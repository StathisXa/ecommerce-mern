// Controller = μια συνάρτηση (function) που διαχειρίζεται ένα συγκεκριμένο request του χρήστη
// Είναι ο “εγκέφαλος” ενός API endpoint, Παίρνει δεδομένα από το frontend → κάνει λογική → επιστρέφει απάντηση
// endpoint = συνδυασμός: HTTP Method(π.χ.GET), URL route(π.χ./login), Controller function(π.χ.loginUser)
// Endpoint = το URL στο backend που ενεργοποιεί έναν controller

import userModel from "../models/userModel.js";
// validator: βιβλιοθήκη για να ελέγχουμε αν ένα email είναι σωστό, αν ένα password είναι ισχυρό, κλπ.
import validator from 'validator';
// bcrypt: βιβλιοθήκη για ασφαλή hash των passwords
import bcrypt from 'bcrypt';
// jwt: βιβλιοθήκη για δημιουργία JSON Web Tokens (JWT) για authentication
// JWT = JSON Web Token, Είναι το "εισιτήριο" που αποδεικνύει ότι ο χρήστης είναι συνδεδεμένος, το στέλνει με κάθε request
import jwt from 'jsonwebtoken';


// μια συναρτηση που γυρναει ενα token, Παίρνει το user ID (το _id από τη MongoDB), Το “κλείνει” μέσα σε ένα αντικείμενο, Το κρυπτογραφεί / “υπογράφει” και στο γυρναει
const createToken = (id) => {
    // jwt.sign() = παιρνει το id και "υπογράφει" κρυπτογραφικά με το secret key (process.env.JWT_SECRET)
    return jwt.sign({ id }, process.env.JWT_SECRET)
}



// Route for user login
const loginUser = async (req, res) => {

    try {

        const { email, password } = req.body;

        const user = await userModel.findOne({ email });
        if (!user) {
            return res.json({ success: false, message: "User doesn't exists" })
        }

        // Η bcrypt συγκρίνει: password → το plain-text password που έγραψε ο χρήστης στη φόρμα, user.password → τον hashed password που υπάρχει στη βάση
        const isMatch = await bcrypt.compare(password, user.password);

        if (isMatch) {

            const token = createToken(user._id)
            res.json({ success: true, token })

        }
        else {
            res.json({ success: false, message: 'Invalid credentials' })
        }

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }

}


// Route for user register
// Ο controller ξεκινάει, async function (γιατί έχει database queries)
const registerUser = async (req, res) => {

    try {
        // Το frontend στέλνει ένα JSON, req.body είναι αυτό το object
        const { name, email, password } = req.body;

        // checking user already exists or not
        // userModel είναι το Mongoose Model που συνδέεται με τη συλλογή users στη MongoDB
        // επιτρέπει να κάνεις: userModel.find(),findOne(),create(),updateOne(),deleteOne()
        const exists = await userModel.findOne({ email });
        if (exists) {
            return res.json({ success: false, message: 'User already exists' })
        }

        // validating email format & strong password
        // validator βιβλιοθήκη που κάνει ελέγχους (validations), isEmail() μέθοδος που ελέγχει αν ένα string έχει σωστή μορφή email (true or false)
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: 'Please enter a valid email' })
        }
        if (password.length < 8) {
            return res.json({ success: false, message: 'Please enter a strong password' })
        }


        // hashing user password
        // Το salt είναι ένα τυχαίο string π.χ. "ah82!ks9s&1...", χρησιμοποιούμε για να κρυπτογραφούμε το password με μοναδικό τρόπο
        // Το “10” είναι ο αριθμός των rounds (πόσο δύσκολη / ασφαλής είναι η κρυπτογράφηση)
        const salt = await bcrypt.genSalt(10)
        // παιρνουμε password που έγραψε ο χρήστης (π.χ. "12345678"), το salt που δημιουργήσαμε και φτιάχνουμε ενα κρυπτογραφημένο string που αποθηκευουμε στην βαση
        const hashedPassword = await bcrypt.hash(password, salt)

        // Δημιουργία νέου χρήστη
        const newUser = new userModel({
            name,
            email,
            password: hashedPassword
        })


        // .save() γράφει τον χρήστη στο MongoDB
        const user = await newUser.save()

        // Δημιουργία token για login
        const token = createToken(user._id)

        // Τελική απάντηση στο frontend, το frontend αποθηκεύει το token → άρα ο χρήστης θεωρείται logged in
        res.json({ success: true, token })


    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }

}


// Route for admin login
const adminLogin = async (req, res) => {

    try {
        // POST request (συνήθως από μια φόρμα login) παίρνει το email και το password που έστειλε ο admin
        const { email, password } = req.body;

        // γίνεται αναζήτηση σε βάση δεδομένων, Απλά συγκρίνει όσα έστειλε ο χρήστης με αυτά που έχεις αποθηκεύσει στο .env
        if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
            // Υπογράφει ένα JWT,Χρησιμοποιεί ως "μυστικό" το JWT_SECRET,Δημιουργία JWT token
            const token = jwt.sign(email+password, process.env.JWT_SECRET)
            // Στέλνει στον client ένα JSON με: success: true, το token που μόλις δημιουργήθηκε
            res.json({ success: true, token })
        }
        else {
            // Στέλνει μήνυμα αποτυχίας
            res.json({ success: false, message: "Invalid credentials" })
        }

    }
    catch (error) {
        // Αν προκύψει κάποιο runtime error, το καταγράφει στο console και επιστρέφει μήνυμα αποτυχίας
        console.log(error);
        res.json({ success: false, message: error.message })
    }

}


export { loginUser, registerUser, adminLogin }