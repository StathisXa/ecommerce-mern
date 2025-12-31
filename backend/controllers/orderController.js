import { response } from "express";
import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import Stripe from 'stripe'


// global variables για νομισμα και κοστος παραδοσης
const currency = 'usd'
const deliveryCharge = 10

// Δημιουργείς ένα Stripe object χρησιμοποιώντας το secret key από το .env, επιτρέπει στο backend να επικοινωνεί με την Stripe για δημιουργία session, πληρωμές κλπ.
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)


// placing orders using COD (cash on delivery) Method
const placeOrder = async (req, res) => {

    try {

        // Παίρνεις τα δεδομένα από το request, userId απο authUser middleware (JWT), items απο frontend (cart items), amount απο frontend (σύνολο), address απο frontend (φόρμα checkout)
        const { userId, items, amount, address } = req.body;

        // Δημιουργία αντικειμένου παραγγελίας, Ένα καθαρό JS object που ταιριάζει 100% με το orderSchema, status ΔΕΝ το βάζεις γιατί στο schema έχει: default: 'Order Placed'
        const orderData = {
            userId,
            items,
            address,
            amount,
            paymentMethod: "COD",
            payment: false,
            date: Date.now()
        }

        // Δημιουργία Order document, ΑΚΟΜΑ δεν έχει γραφτεί στη βάση
        const newOrder = new orderModel(orderData)

        // Αποθήκευση στη βάση
        await newOrder.save()

        // Καθαρίζεις το καλάθι του χρήστη
        await userModel.findByIdAndUpdate(userId, { cartData: {} })

        // Response στο frontend
        res.json({ success: true, message: "Order Placed" })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }

}



// placing orders using Stripe Method (επανω εχω φτιαξει την stripe)
const placeOrderStripe = async (req, res) => {

    try {
        // Παίρνεις τα δεδομένα από το request, userId απο authUser middleware (JWT), items απο frontend (cart items), amount απο frontend (σύνολο), address απο frontend (φόρμα checkout)
        const { userId, items, amount, address } = req.body;
        // origin: η διεύθυνση του frontend (req.headers.origin) για να φτιάξεις τα success και cancel URL
        const { origin } = req.headers

        // // Δημιουργία αντικειμένου παραγγελίας, Ένα καθαρό JS object που ταιριάζει 100% με το orderSchema
        const orderData = {
            userId,
            items,
            address,
            amount,
            paymentMethod: "Stripe",
            payment: false,
            date: Date.now()
        }

        // Δημιουργία Order document, ΑΚΟΜΑ δεν έχει γραφτεί στη βάση
        const newOrder = new orderModel(orderData)

        // Αποθήκευση στη βάση
        await newOrder.save()

        // φτιαχνεις ενα πινακα που εχει μεσα για καθε προιον στο καλαθι, ποσο κοστιζει και ειναι στο line_items και χρεωνεις μετα σαν τελευταιο στοιχειο τα μεταφορικα
        // Δημιουργία line_items για Stripe, Stripe χρειάζεται τα line items για το checkout
        // Το items εδώ αντιστοιχεί σε όλα τα προϊόντα που έχει επιλέξει ο χρήστης και είναι μέσα στο καλάθι του κατά την στιγμή του checkout
        // Κάθε στοιχείο στο items είναι ένα αντικείμενο που περιέχει συνήθως: {_id: "productId",   // το MongoDB _id του προϊόντος name: "Product Name",price: 500,quantity: 2,size: "M" // αν υπάρχουν διαφορετικά μεγέθη}
        // Όλα αυτά τα αντικείμενα μαζί δημιουργούν την παραγγελία (order) και αποθηκεύονται στο orderModel στη βάση
        const line_items = items.map((item) => ({
            // Κάθε προϊόν μετατρέπεται σε:
            price_data: {
                // νόμισμα
                currency: currency,
                product_data: {
                    // όνομα προϊόντος
                    name: item.name
                },
                // τιμή σε smallest currency unit
                unit_amount: item.price * 1
            },
            // ποσότητα προϊόντος
            quantity: item.quantity
        }))

        // Δημιουργείς ένα extra line item για τα μεταφορικά
        line_items.push({
            price_data: {
                currency: currency,
                product_data: {
                    name: 'Delivery Charges'
                },
                unit_amount: deliveryCharge * 1
            },
            quantity: 1
        })

        // stripe.checkout.sessions.create(...) → δημιουργεί ένα Stripe checkout session
        const session = await stripe.checkout.sessions.create({
            // success_url → URL στο frontend αν ολοκληρωθεί η πληρωμή. Στέλνεις query params success=true και orderId
            success_url: `${origin}/verify?success=true&orderId=${newOrder._id}`,
            // cancel_url → URL αν ο χρήστης ακυρώσει
            cancel_url: `${origin}/verify?success=false&orderId=${newOrder._id}`,
            // line_items → τα προϊόντα + delivery
            line_items,
            // mode: 'payment' → καθορίζει ότι είναι one-time payment
            mode: 'payment',
        })

        // session_url: session.url => Όταν δημιουργείς ένα Stripe checkout session η Stripe σου επιστρέφει ένα αντικείμενο session
        res.json({ success: true, session_url: session.url })


    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }

}

// Verify Stripe
const verifyStripe = async (req, res) => {

    // orderId → ποια παραγγελία ελέγχουμε, success → "true" ή "false" (έρχεται από το URL), userId → ποιος χρήστης έκανε την παραγγελία
    const { orderId, success, userId } = req.body

    try {
        // userId → ποιος χρήστης έκανε την παραγγελία
        if (success === "true") {
            // ΔΕΝ δημιουργείς νέο order, απλά ενημερώνεις το υπάρχον, οτι εγινε το payment
            await orderModel.findByIdAndUpdate(orderId, { payment: true });
            // Ο χρήστης πλήρωσε, Άρα το καλάθι του πρέπει να αδειάσει, Αν ξαναμπεί στο site → καθαρό cart
            await userModel.findByIdAndUpdate(userId, { cartData: {} });
            res.json({ success: true });
        }
        else {
            // Η πληρωμή δεν ολοκληρώθηκε, σβήνεις την παραγγελία, δεν θες unpaid orders στη βάση
            await orderModel.findByIdAndDelete(orderId);
            res.json({ success: false })
        }

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }

}


// placing orders using Razor Method
const placeOrderRazorpay = async (req, res) => {



}


// All Orders data for admin Panel
const allOrders = async (req, res) => {

    try {

        // Παίρνεις όλα τα orders, δεν φιλτραρεις τιποτα 
        const orders = await orderModel.find({})
        res.json({ success: true, orders })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }

}


// User Order Data For Frontend
const userOrders = async (req, res) => {

    try {
        // Το authUser middleware: διαβάζει το token, βρίσκει τον χρήστη, βάζει userId στο req.body, Άρα εδώ: userId === logged in user
        const { userId } = req.body
        // orderModel.find({ userId }) Φέρε μου ΟΛΑ τα orders που ανήκουν σε αυτόν τον χρήστη
        const orders = await orderModel.find({ userId })

        res.json({ success: true, orders })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }

}


// update order status from Admin Panel
const updateStatus = async (req, res) => {

    try {

        // orderId → το _id της παραγγελίας που θέλουμε να ενημερώσουμε, status → η νέα κατάσταση
        const { orderId, status } = req.body

        // Χρησιμοποιεί Mongoose για να βρει την παραγγελία με _id = orderId Και να αλλάξει μόνο το πεδίο status, Δεν αγγίζει τα υπόλοιπα πεδία
        await orderModel.findByIdAndUpdate(orderId, { status })
        res.json({ success: true, message: 'Status Updated' })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }

}

export { verifyStripe, placeOrder, placeOrderStripe, placeOrderRazorpay, allOrders, userOrders, updateStatus }