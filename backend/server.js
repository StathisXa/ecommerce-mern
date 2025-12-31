import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import connectDB from './config/mongodb.js'
import connectCloudinary from './config/cloudinary.js'
import userRouter from './routes/userRoute.js'
import productRouter from './routes/productRoute.js'
import cartRouter from './routes/cartRoute.js'
import orderRouter from './routes/orderRoute.js'
// Φορτώνει το Express framework με ES Modules (μοντέρνο τρόπο), Αν δεν είχες "type": "module"(στο package,json), αυτό θα έβγαζε error
// Φέρνει το middleware CORS που επιτρέπει στο frontend σου να κάνει requests στο backend CLIENT ---> MIDDLEWARE ---> ROUTE ---> RESPONSE
// Φορτώνει αυτόματα τη βιβλιοθήκη dotenv ΚΑΙ ταυτόχρονα ενεργοποιεί το αρχείο .env σου


// App Config
// δημιουργεί μια Express εφαρμογή [είναι η καρδιά του backend, πάνω σε αυτό γράφεις routes, middleware, είναι όλο το API σου (app είναι το αντικείμενο που χειρίζεται όλα τα HTTP requests)]
const app = express()
// αν υπάρχει η μεταβλητή PORT από τα environment variables αποθηκευσαι την στην port αλλιως αποθηκευεσαι το 4000 στην port
const port = process.env.PORT || 4000

// καλουμε τις συναρτησεις που εχουμε φτιαξει
connectDB()
connectCloudinary()


// middlewares
// Ό,τι αίτημα (POST, PUT, PATCH) έρχεται στο backend και έχει JSON στο body, διάβασέ το και κάνε το διαθέσιμο στο req.body
app.use(express.json())
// CORS = Cross-Origin Resource Sharing, Είναι μηχανισμός ασφαλείας των browsers, Γιατί το frontend σου (React) τρέχει σε: http://localhost:3000
// Και το backend σου (Express) τρέχει σε: http://localhost:4000 , Επιτρέπει στο frontend σου να μιλήσει με το backend σου
app.use(cors())


// api endpoints
// app.use() = μέθοδος του Express λέει στον server να χρησιμοποιεί ένα middleware ή router για όλα τα αιτήματα που ταιριάζουν με ένα συγκεκριμένο path
// με λίγα λογια: Κάθε request που ταιριάζει με /api/user/... θα περνάει στον userRouter και εκεί θα αποφασιστεί ποιος controller θα το χειριστεί
app.use('/api/user',userRouter)
app.use('/api/product',productRouter)
app.use('/api/cart',cartRouter)
app.use('/api/order',orderRouter)

// api.get = Δημιουργεί route handler για GET requests, Το get σημαίνει ότι ο server θα αντιδράσει σε αιτήματα GET, π.χ. όταν το frontend κάνει fetch('http://localhost:4000/')
// '/' Είναι το path ή endpoint, σημαίνει την βασική διαδρομή του API, Αν http://localhost:4000 , τότε αντιστοιχεί http://localhost:4000/
// (req, res) => { ... } = callback function που τρέχει όταν έρχεται το αίτημα, request object, response object
// res.send('API Working') = Στέλνει μια απλή απάντηση στον client, client θα λάβει το κείμενο "API Working" στο σώμα της απόκρισης
app.get('/',(req,res)=>{
    res.send('API Working')
})


// listen λέει στον Express server να αρχίσει να ακούει αιτήματα σε μια συγκεκριμένη θύρα (port)
// app.listen = ξεκινάει τον Express server και τον συνδέει με μια θύρα, port = η θύρα στην οποία "ακούει" ο server, ()=> console.log(...) = callback function απλώς ενημερώνει ότι ο server έχει ξεκινήσει
app.listen(port, ()=> console.log('Server started on PORT : '+ port))