import multer from "multer";
// multer είναι middleware για Express που επιτρέπει να δεχόμαστε αρχεία από forms (π.χ. εικόνες προϊόντων) μέσω multipart/form-data
// Όταν ανεβάζει ο χρήστης μια εικόνα, το multer: Διαβάζει το αρχείο, αποθηκεύει κάπου, Προσθέτει στο req το αντικείμενο req.file


// multer.diskStorage = Όταν ανεβάζει κάποιος ένα αρχείο, αποθήκευσέ το στον δίσκο και χρησιμοποίησε δικές μου ρυθμίσεις για το πού και πώς θα ονομαστεί
const storage = multer.diskStorage({
    // Με ποιο όνομα θα αποθηκευτεί το αρχείο
    // req → το request αντικείμενο (όπως σε Express), file → πληροφορίες του ανεβασμένου αρχείου, callback(error, filename) → Μια function που πρέπει να καλέσεις όταν αποφασίσεις το όνομα
    filename:function(req,file,callback){
        // null → δεν υπάρχει σφάλμα, ile.originalname → χρησιμοποίησε το ίδιο όνομα που είχε το αρχείο στον υπολογιστή του χρήστη για αποθήκευση στον server
        callback(null,file.originalname)
    }
})


// δημιουργείς το Multer middleware
const upload = multer({storage});

export default upload