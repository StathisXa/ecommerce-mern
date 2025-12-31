import express from 'express';
import { loginUser, registerUser, adminLogin } from "../controllers/userController.js";


// Το Router() σου επιτρέπει να φτιάξεις μονάδες routes που μπορείς μετά να κάνεις app.use("/api/user", userRouter)
const userRouter = express.Router();

// Δημιουργείς POST endpoints για registration, login και admin login, Κάθε endpoint καλεί τον αντίστοιχο controller
userRouter.post('/register',registerUser)
userRouter.post('/login',loginUser)
userRouter.post('/admin',adminLogin)


// userRouter.post('/register', registerUser) κανει τα παρακατω
// Δημιουργεί ένα POST endpoint στο path /register
// Όταν ο frontend κάνει ένα POST request π.χ. σε http://localhost:4000/api/user/register με τα στοιχεία ενός νέου χρήστη, 
// θα τρέξει η συνάρτηση registerUser
// Αυτή η συνάρτηση είναι ο controller που θα φροντίσει: επαληθεύσει δεδομένων, κρυπτογραφήσει password, δημιουργήσει χρήστη στη βάση, στείλει απάντηση στον client

export default userRouter;