export type Role = "customer" | "admin";

export type User = {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  role: Role;
  address_line: string;
  city: string;
  district: string;
  postal_code: string;
  created_at: string;
};

export type Pricing = {
  markup_percent: string;
  sourcing_fee_eur: string;
  fx_eur_bdt: string;
  default_duty_percent: string;
  vat_percent: string;
  intl_shipping_per_kg_eur: string;
  min_intl_shipping_eur: string;
  local_delivery_bdt: string;
  quote_validity_hours: number;
};

export type Quote = {
  id: string;
  request_id: string;
  product_cost_eur: string;
  markup_eur: string;
  sourcing_fee_eur: string;
  intl_shipping_eur: string;
  fx_eur_bdt: string;
  product_bdt: string;
  markup_bdt: string;
  sourcing_fee_bdt: string;
  intl_shipping_bdt: string;
  duty_bdt: string;
  vat_bdt: string;
  local_delivery_bdt: string;
  total_bdt: string;
  markup_percent: string;
  duty_percent: string;
  vat_percent: string;
  weight_kg: string;
  quantity: number;
  admin_notes: string;
  status: string;
  valid_until: string;
  created_at: string;
};

export type ProductRequest = {
  id: string;
  customer_id: string;
  product_url: string;
  product_title: string;
  product_image_url: string;
  store_name: string;
  store_country: string;
  listed_price: string | null;
  listed_currency: string;
  quantity: number;
  estimated_weight_kg: string;
  customer_notes: string;
  scrape_notes: string;
  status: string;
  created_at: string;
  updated_at: string;
  latest_quote: Quote | null;
  customer: User | null;
};

export type Batch = {
  id: string;
  batch_code: string;
  status: string;
  origin_hub: string;
  destination: string;
  tracking_number: string;
  notes: string;
  departed_at: string | null;
  arrived_at: string | null;
  created_at: string;
  order_count: number;
  orders?: Order[];
};

export type Order = {
  id: string;
  order_number: string;
  customer_id: string;
  request_id: string;
  quote_id: string;
  batch_id: string | null;
  total_bdt: string;
  payment_status: string;
  fulfillment_status: string;
  payment_method: string;
  shipping_name: string;
  shipping_phone: string;
  shipping_address: string;
  shipping_city: string;
  shipping_district: string;
  shipping_postal_code: string;
  purchase_reference: string;
  admin_notes: string;
  confirmed_at: string | null;
  paid_at: string | null;
  created_at: string;
  request: ProductRequest | null;
  quote: Quote | null;
  batch: Batch | null;
  customer: User | null;
};

export type LandedPrice = {
  product_cost_eur: string;
  markup_eur: string;
  sourcing_fee_eur: string;
  intl_shipping_eur: string;
  fx_eur_bdt: string;
  product_bdt: string;
  markup_bdt: string;
  sourcing_fee_bdt: string;
  intl_shipping_bdt: string;
  duty_bdt: string;
  vat_bdt: string;
  local_delivery_bdt: string;
  total_bdt: string;
  markup_percent: string;
  duty_percent: string;
  vat_percent: string;
  quantity: number;
  weight_kg: string;
  revenue_bdt: string;
};

export type AdminStats = {
  customers: number;
  open_requests: number;
  pending_quotes: number;
  awaiting_payment: number;
  ready_to_batch: number;
  active_batches: number;
  revenue_bdt: string;
  paid_gmv_bdt: string;
};
