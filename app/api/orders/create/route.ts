import { NextResponse } from "next/server";
import crypto from "crypto";
import { supabaseServer } from "@/lib/supabaseServer";
import { getProductsByIds } from "@/lib/products";
import { shippingCost } from "@/lib/shipping";
import { getShippingSettings } from "@/lib/shippingSettings";
import { CartItem, CreateOrderRequest, CreateOrderResponse } from "@/types/order";
import { effectivePrice } from "@/types/product";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_QUANTITY = 99;

const fail = (error: string, status: number) =>
    NextResponse.json<CreateOrderResponse>({ ok: false, error }, { status });

/**
 * Crea la orden con precios tomados de la tabla `products` (nunca del cliente)
 * y devuelve la firma de integridad de Bold para el total calculado aquí.
 */
export async function POST(request: Request) {
    try {
        const secret = process.env.BOLD_SECRET_KEY;
        if (!secret) {
            return fail("Falta BOLD_SECRET_KEY", 500);
        }

        const data: CreateOrderRequest = await request.json();
        const requested = Array.isArray(data.items) ? data.items : [];

        const validRequest =
            requested.length > 0 &&
            requested.every(
                (i) =>
                    typeof i?.id === "string" &&
                    UUID_RE.test(i.id) &&
                    Number.isInteger(i.quantity) &&
                    i.quantity >= 1 &&
                    i.quantity <= MAX_QUANTITY
            );
        if (!validRequest) {
            return fail("El carrito no es válido", 400);
        }

        const products = await getProductsByIds([...new Set(requested.map((i) => i.id))]);

        const items: CartItem[] = [];
        for (const { id, quantity } of requested) {
            const product = products.get(id);
            if (!product) {
                return fail("Uno de los productos ya no está disponible", 409);
            }
            if (product.freeDownload) {
                return fail(`"${product.title}" es de descarga gratuita y no se compra en el carrito`, 409);
            }
            items.push({
                id,
                title: product.title,
                price: effectivePrice(product),
                quantity,
                image: product.coverImage,
            });
        }

        const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
        if (typeof data.city !== "string" || !data.city.trim()) {
            return fail("Selecciona la ciudad de envío", 400);
        }
        const shipping = shippingCost(data.city, subtotal, await getShippingSettings());
        if (shipping === null) {
            return fail("No se pudo calcular el envío", 400);
        }
        const total = subtotal + shipping;
        const invoiceId = `INV-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;

        const { error } = await supabaseServer.from("orders").insert([
            {
                invoice_id: invoiceId,
                buyer_name: data.buyerName,
                buyer_email: data.buyerEmail,
                buyer_phone: data.buyerPhone,
                country: data.country,
                department: data.department,
                city: data.city,
                address: data.address,
                apartment: data.apartment,
                postal_code: data.postalCode,
                notes: data.notes,
                subscribe: data.subscribe,
                items,
                subtotal,
                shipping,
                total,
            },
        ]);

        if (error) {
            console.error("❌ Error Supabase:", error);
            return fail(error.message, 500);
        }

        const integrity = crypto
            .createHash("sha256")
            .update(`${invoiceId}${total}COP${secret}`)
            .digest("hex");

        console.log(`🧾 Pedido ${invoiceId} guardado en Supabase`);
        return NextResponse.json<CreateOrderResponse>({ ok: true, invoiceId, total, integrity });
    } catch (err) {
        console.error("❌ Error general:", err);
        return fail("Error al guardar el pedido", 500);
    }
}
