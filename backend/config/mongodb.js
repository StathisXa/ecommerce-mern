import mongoose from "mongoose";
// βιβλιοθήκη mongoose = να συνδεθείς με το MongoDB Atlas, να δημιουργείς models / schemas, να κάνεις CRUD operations στη βάση


// η σύνδεση στη MongoDB είναι ασύγχρονη, δηλαδή μπορεί να πάρει χρόνο, οπότε πρέπει να περιμένεις με await
const connectDB = async () => {

    // mongoose.connection = Είναι το αντικείμενο σύνδεσης της MongoDB, Μέσα από αυτό μπορείς να παρακολουθείς τι συμβαίνει με τη σύνδεση, π.χ. πότε συνδέθηκε, πότε χάλασε, πότε αποσυνδέθηκε
    // .on('connected', ...) = Το .on() είναι μια μέθοδος που λέει "Όταν συμβεί αυτό το event(connected δλδ τωρα), εκτέλεσε την παρακάτω συνάρτηση"
    mongoose.connection.on('connected',() => {
        console.log('DB Connected');
    })

    // Προσπαθεί να συνδεθεί στη MongoDB χρησιμοποιώντας το connection string από το .env
    // process.env.MONGODB_URI = ψάξε στο .env για μια μεταβλητή με όνομα MONGODB_URI και χρησιμοποίησε την τιμή της
    await mongoose.connect(`${process.env.MONGODB_URI}/e-commerce`)

}

// Μπορείς να καλέσεις αυτή τη συνάρτηση από το server.js σου για να συνδεθείς στη βάση
export default connectDB;