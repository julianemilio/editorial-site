// /types/order.ts

export interface CartItem {
    id: string;
    title: string;
    price: number;
    quantity: number;
    image?: string;
}

export interface BillingFormData {
    firstName: string;
    lastName: string;
    idNumber: string;
    country: string;
    address: string;
    apartment: string;
    city: string;
    department: string;
    postalCode: string;
    phone: string;
    email: string;
    notes: string;
    subscribe: boolean;
}

/** Lo que envía el checkout. Precios y totales se calculan en el servidor. */
export interface CreateOrderRequest extends BillingFormData {
    buyerName: string;
    buyerEmail: string;
    buyerPhone: string;
    items: Pick<CartItem, "id" | "quantity">[];
}

export interface CreateOrderResponse {
    ok: boolean;
    error?: string;
    invoiceId?: string;
    total?: number;
    integrity?: string;
}
