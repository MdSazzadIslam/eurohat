from __future__ import annotations

import json
import re
from dataclasses import dataclass
from decimal import Decimal, InvalidOperation
from urllib.parse import urlparse

import httpx
from bs4 import BeautifulSoup

STORE_MAP = {
    "amazon.de": ("Amazon Germany", "Germany"),
    "amazon.fr": ("Amazon France", "France"),
    "amazon.it": ("Amazon Italy", "Italy"),
    "amazon.es": ("Amazon Spain", "Spain"),
    "amazon.nl": ("Amazon Netherlands", "Netherlands"),
    "amazon.pl": ("Amazon Poland", "Poland"),
    "amazon.se": ("Amazon Sweden", "Sweden"),
    "zalando.de": ("Zalando", "Germany"),
    "zalando.fr": ("Zalando", "France"),
    "aboutyou.de": ("ABOUT YOU", "Germany"),
    "otto.de": ("OTTO", "Germany"),
    "mediamarkt.de": ("MediaMarkt", "Germany"),
    "saturn.de": ("Saturn", "Germany"),
    "ikea.com": ("IKEA", "Europe"),
    "hm.com": ("H&M", "Europe"),
    "zara.com": ("Zara", "Spain"),
    "uniqlo.com": ("Uniqlo", "Europe"),
    "apple.com": ("Apple", "Europe"),
    "mediamarkt.nl": ("MediaMarkt", "Netherlands"),
    "bol.com": ("bol", "Netherlands"),
    "cdiscount.com": ("Cdiscount", "France"),
    "fnac.com": ("Fnac", "France"),
    "darty.com": ("Darty", "France"),
    "elcorteingles.es": ("El Corte Inglés", "Spain"),
}


@dataclass
class ScrapedProduct:
    title: str = ""
    image_url: str = ""
    price: Decimal | None = None
    currency: str = "EUR"
    store_name: str = ""
    store_country: str = ""
    notes: str = ""


def identify_store(url: str) -> tuple[str, str]:
    host = urlparse(url).netloc.lower().removeprefix("www.")
    for needle, meta in STORE_MAP.items():
        if host == needle or host.endswith("." + needle) or needle in host:
            return meta
    country = _country_from_host(host)
    label = host.split(".")[0].replace("-", " ").title() if host else "European store"
    return label, country


def _country_from_host(host: str) -> str:
    tld_map = {
        ".de": "Germany",
        ".fr": "France",
        ".it": "Italy",
        ".es": "Spain",
        ".nl": "Netherlands",
        ".be": "Belgium",
        ".at": "Austria",
        ".pl": "Poland",
        ".se": "Sweden",
        ".dk": "Denmark",
        ".fi": "Finland",
        ".ie": "Ireland",
        ".pt": "Portugal",
        ".cz": "Czechia",
        ".eu": "Europe",
    }
    for tld, country in tld_map.items():
        if host.endswith(tld):
            return country
    return "Europe"


def _parse_price(raw: str | None) -> Decimal | None:
    if not raw:
        return None
    cleaned = raw.strip().replace("\xa0", " ")
    cleaned = re.sub(r"[^\d,.\-]", "", cleaned)
    if not cleaned:
        return None
    if "," in cleaned and "." in cleaned:
        if cleaned.rfind(",") > cleaned.rfind("."):
            cleaned = cleaned.replace(".", "").replace(",", ".")
        else:
            cleaned = cleaned.replace(",", "")
    elif "," in cleaned:
        parts = cleaned.split(",")
        cleaned = cleaned.replace(",", ".") if len(parts[-1]) == 2 else cleaned.replace(",", "")
    try:
        value = Decimal(cleaned)
    except InvalidOperation:
        return None
    return value if value > 0 else None


def _json_ld_products(soup: BeautifulSoup) -> list[dict]:
    found: list[dict] = []
    for tag in soup.find_all("script", attrs={"type": "application/ld+json"}):
        if not tag.string:
            continue
        try:
            data = json.loads(tag.string)
        except json.JSONDecodeError:
            continue
        stack = data if isinstance(data, list) else [data]
        while stack:
            item = stack.pop()
            if isinstance(item, list):
                stack.extend(item)
                continue
            if not isinstance(item, dict):
                continue
            item_type = item.get("@type")
            types = item_type if isinstance(item_type, list) else [item_type]
            if any(t in {"Product", "ProductGroup"} for t in types if t):
                found.append(item)
            if "@graph" in item:
                stack.append(item["@graph"])
    return found


def scrape_product(url: str) -> ScrapedProduct:
    store_name, store_country = identify_store(url)
    result = ScrapedProduct(store_name=store_name, store_country=store_country)
    headers = {
        "User-Agent": (
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
            "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
        ),
        "Accept-Language": "en-US,en;q=0.9,de;q=0.8",
    }
    try:
        with httpx.Client(follow_redirects=True, timeout=12.0, headers=headers) as client:
            response = client.get(url)
            response.raise_for_status()
    except Exception as exc:  # noqa: BLE001
        result.notes = f"Could not fetch the product page automatically ({exc.__class__.__name__})."
        return result

    soup = BeautifulSoup(response.text, "html.parser")
    og_title = soup.find("meta", property="og:title")
    og_image = soup.find("meta", property="og:image")
    og_price = soup.find("meta", property="product:price:amount") or soup.find(
        "meta", property="og:price:amount"
    )
    og_currency = soup.find("meta", property="product:price:currency") or soup.find(
        "meta", property="og:price:currency"
    )

    result.title = (og_title.get("content") if og_title else "") or (
        soup.title.string.strip() if soup.title and soup.title.string else ""
    )
    result.image_url = og_image.get("content") if og_image else ""
    result.price = _parse_price(og_price.get("content") if og_price else None)
    if og_currency and og_currency.get("content"):
        result.currency = og_currency["content"].upper()

    if not result.price or not result.title:
        for product in _json_ld_products(soup):
            result.title = result.title or str(product.get("name") or "")
            image = product.get("image")
            if not result.image_url:
                if isinstance(image, list) and image:
                    result.image_url = str(image[0])
                elif isinstance(image, str):
                    result.image_url = image
            offers = product.get("offers")
            offer = offers[0] if isinstance(offers, list) and offers else offers
            if isinstance(offer, dict):
                result.price = result.price or _parse_price(str(offer.get("price") or offer.get("lowPrice") or ""))
                if offer.get("priceCurrency"):
                    result.currency = str(offer["priceCurrency"]).upper()

    if result.price and result.currency != "EUR":
        result.notes = f"Listed currency is {result.currency}; admin will convert to EUR for quoting."
    elif not result.price:
        result.notes = "Price was not published in page metadata. Customer or admin can enter it."
    return result
