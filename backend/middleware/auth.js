import jwt from 'jsonwebtoken'

// Express middleware για authentication, Ελέγχει αν ο χρήστης είναι logged in, Αν ΝΑΙ → αφήνει το request να συνεχίσει
// req → το request του client, res → το response που θα στείλεις, next → συνάρτηση που λέει “πήγαινε στο επόμενο middleware / controller”
const authUser = async (req, res, next) => {

    // Παίρνεις το token από τα headers
    const { token } = req.headers;

    // Έλεγχος: υπάρχει token; Αν δεν υπάρχει token κόβεις το request
    if (!token) {
        return res.json({ success: false, message: 'Not Authorized Login Again' })
    }

    // try/catch για ασφάλεια, μπορεί το token να είναι ληγμένο, αλλοιωμένο, λάθος secret
    try {

        // Το frontend στέλνει ένα υπογεγραμμένο JWT string που ΠΕΡΙΕΧΕΙ payload (π.χ. userId)
        // jwt.verify(...) = Παίρνει ένα JWT token (string), Ελέγχει: αν είναι γνήσιο, αν έχει πειραχτεί, αν έχει λήξει,Αν ΟΛΑ είναι ΟΚ → επιστρέφει το payload, Αν ΟΧΙ → πετάει error
        // token = Έρχεται από: req.headers.token, Είναι string, όχι object, process.env.JWT_SECRET = Το μυστικό κλειδί του server, υπαρχει στο .env
        const token_decode = jwt.verify(token, process.env.JWT_SECRET)
        // Περνάς το userId στο request, Έτσι το controller δεν χρειάζεται να ξαναδιαβάσει token
        // req.body = είναι το αντικείμενο που περιέχει τα δεδομένα που έστειλε ο client
        // token_decode.userId = Παίρνεις το userId από το decoded token, Αυτό το userId είναι: αξιόπιστο, verified, ΔΕΝ έρχεται από frontend
        req.body.userId = token_decode.id; // req.body.userId = token_decode.userId ειχα γραψει αυτο και δεν εβρισκε τον user στην βαση γιατι φτιαχνοταν απο τον userController χρηστης με Id
        // console.log('Decoded userId:', token_decode.userId); // πρόσθεσε αυτό για να βρω το error με το token του χρηστη
        // Συνεχίζεις στο controller
        next()

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }

}

export default authUser