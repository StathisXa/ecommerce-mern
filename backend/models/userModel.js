import mongoose from "mongoose";


const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    // Το καλάθι του χρήστη, σε μορφή object, π.χ. {"productId1": { "M": 2, "L": 1 },"productId2": { "XL": 1 }}
    cartData: { type: Object, default: {} },
}, { minimize: false })
// Από default, το Mongoose κάνει:“minimize” τα objects δλδ Αν ένα object είναι άδειο {}, το Mongoose ΔΕΝ το αποθηκεύει στη βάση
// minimize: false = ΜΗΝ διαγράψεις τα empty objects. Κράτα το cartData ακόμα κι αν είναι {}, ωστε να υπαρχει το καλαθι και να βαλω προιοντα

// Αν υπάρχει ήδη model user → χρησιμοποίησέ το, Αλλιώς → δημιούργησέ το
const userModel = mongoose.models.user || mongoose.model('user',userSchema);

export default userModel