import userModel from "../models/userModel.js"

// ΚΑΘΑΡΟ API DESIGN (πως σκεφτεται το api σου)
// Function	Ρόλος (ρολος τηε καθε Function)
// addToCart	+1 ή create
// updateCart	set quantity
// removeFromCart (optional)	delete
// getUserCart	read


//  add products to user cart
const addToCart = async (req, res) => {
    // Αυτό είναι pure READ endpoint, Να επιστρέψει ΤΗΝ ΑΛΗΘΕΙΑ ΤΗΣ ΒΑΣΗΣ, Όχι το local cart του frontend
    try {

        // Παίρνεις τα δεδομένα από το request, userId → ποιος χρήστης, itemId → ποιο προϊόν, size → ποιο μέγεθος
        // Το userId το έβαλε το auth middleware, όχι ο χρήστης
        const { userId, itemId, size } = req.body

        // ελεγχος για error αν δεν βρισκω χρηστη
        // console.log(req.body.userId)

        // Φέρνεις τον χρήστη από τη βάση, παραδειγμα: {_id: "...",name: "Giorgos",email: "...",cartData: { "p1001": { "M": 2 }}}
        const userData = await userModel.findById(userId)

        // παιρνεις το καλαθι του χρηστη 
        let cartData = await userData.cartData;

        // το κονεπτ παντα ειναι: Πρώτα ελέγχεις αν κάτι υπάρχει → μετά αποφασίζεις τι να κάνεις, αν υπάρχει → το ενημερώνεις, αν ΔΕΝ υπάρχει → το δημιουργείς

        // ελεγχεις αν υπάρχει ήδη αυτό το προϊόν στο καλάθι;
        if (cartData[itemId]) {
            // αν υπαρχει, ελεγχος μεγεθους τωρα 
            if (cartData[itemId][size]) {
                // αν υπαρχει ηδη το μεγεθος, προσθετεις ενα
                cartData[itemId][size] += 1
            }
            // αν δεν υπάρχει το μέγεθος, το δημιουργείς με ποσότητα 1
            else {
                cartData[itemId][size] = 1
            }
        }
        else {
            // αν δεν υπαρχει το προιον το δημιουργεις και προσθετεις ενα με το μεγεθος που εχει σταλει
            cartData[itemId] = {}
            cartData[itemId][size] = 1
        }

        // ενημερώνει το cartData του χρήστη στη βάση
        await userModel.findByIdAndUpdate(userId, { cartData })

        // γυρναει απαντηση στο frontend 
        res.json({ success: true, message: "Added To Cart" })

    } catch (error) {
        // αλλιως τυπωνει error και το στελνει
        console.log(error);
        res.json({ success: false, message: error.message })
    }

}


//  update user cart
const updateCart = async (req, res) => {

    try {

        // Παίρνεις τα δεδομένα από το request, userId → ποιος χρήστης, itemId → ποιο προϊόν, size → ποιο μέγεθος, quantity → ποσοτητα
        // Το userId το έβαλε το auth middleware, όχι ο χρήστης
        const { userId, itemId, size, quantity } = req.body

        // Φέρνεις τον χρήστη από τη βάση, παραδειγμα: {_id: "...",name: "Giorgos",email: "...",cartData: { "p1001": { "M": 2 }}}
        const userData = await userModel.findById(userId)
        // παιρνεις το καλαθι του χρηστη 
        let cartData = await userData.cartData;

        // βαλε στο cartData με αυτο το Id που ειναι αποθηκευμενο στην βαση και με αυτο το size την ποσοτητα (quantity) που εστειλαν απο το req
        cartData[itemId][size] = quantity

        // ενημερώνει το cartData του χρήστη στη βάση
        await userModel.findByIdAndUpdate(userId, { cartData })

        // γυρναει απαντηση στο frontend 
        res.json({ success: true, message: "Cart Updated" })


    } catch (error) {
        // αλλιως τυπωνει error και το στελνει
        console.log(error);
        res.json({ success: false, message: error.message })
    }

}


//  get user cart data
const getUserCart = async (req, res) => {

    try {

        const { userId } = req.body

        const userData = await userModel.findById(userId)
        let cartData = await userData.cartData;

        res.json({ success: true, cartData });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }

}

export { addToCart, updateCart, getUserCart }