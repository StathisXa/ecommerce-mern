// Αυτό το middleware χρησιμοποιείται για να προστατεύσει routes π.χ. /admin/products
// Το middleware είναι σαν security guard στην πόρτα. 
// Αν το token είναι λάθος: → "Φύγε από δω, δεν μπαίνεις" → res.json(...) → ΤΕΛΟΣ
// Αν το token είναι σωστό: → "ΟΚ, μπορείς να περάσεις μέσα" → next() → Πάει στο controller
import jwt from 'jsonwebtoken'

const adminAuth = async (req, res, next) => {
    try {
        // Headers (πληροφορίες για το αίτημα, Εξηγούν τι είδους αίτημα κάνεις και πώς πρέπει ο server να το χειριστεί)
        // Ψάχνει στα headers να βρει ένα header με όνομα token, Το αποθηκεύει στη μεταβλητή token
        const { token } = req.headers
        // Αν δεν υπάρχει
        if (!token) {
            return res.json({ success: false, message: "Not Authorized Login Again" })
        }
        // Το jwt.verify είναι η αντίστροφη διαδικασία του jwt.sign
        // jwt.verify(token, secret) = Ελέγχει αν το token είναι άθικτο, Ελέγχει αν το token έχει σωστή υπογραφή, Αν όλα είναι σωστά → επιστρέφει το PAYLOAD (Στη δική σου περίπτωση το payload είναι string:"ADMIN_EMAILADMIN_PASSWORD")
        // Το verify σιγουρεύει ότι: το token είναι έγκυρο, δεν αλλοιώθηκε, και δημιουργήθηκε από τον server σου. Αλλά δεν ξέρει ΠΟΙΟΣ χρήστης είναι.
        const token_decode = jwt.verify(token, process.env.JWT_SECRET);
        // Αν ΔΕΝ είναι ίδιο → δεν είναι ο admin → απόρριψη (Το payload σου λέει ποιος είναι)
        if (token_decode !== process.env.ADMIN_EMAIL + process.env.ADMIN_PASSWORD) {
            return res.json({ success: false, message: "Not Authorized Login Again" })
        }

        // Αν όλα είναι καλά → αφήνεις το request να συνεχίσει
        // Το next() είναι μια ειδική συνάρτηση στο Express που:
        // Όταν την καλέσεις, το Express περνάει το request στο ΕΠΟΜΕΝΟ middleware ή controller της ίδιας route
        // πηγαίνει στο επόμενο function που έχεις δηλώσει στη συγκεκριμένη διαδρομή
        next()
    }
    catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message })
    }
}

export default adminAuth