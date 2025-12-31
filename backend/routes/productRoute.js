import express from 'express'
import { listProducts, addProduct, removeProduct, singleProduct } from '../controllers/productController.js'
import upload from '../middleware/multer.js';
import adminAuth from '../middleware/adminAuth.js';

// Για να φτάσει ένα request στο controller μιας route, πρέπει να περάσει ΟΛΑ τα middlewares που έχουν μπει πριν από τον controller
// Και κάθε middleware πρέπει να κάνει ένα από τα δύο: Να καλέσει next() (παει επομενο function) ή σταματάει και στελνει response

const productRouter = express.Router();

// δημιουργεί ένα POST route /add για να ανεβάσεις προϊόντα που έχουν 4 διαφορετικές εικόνες, μία για κάθε πεδίο
// upload.fields() είναι μία μέθοδος του multer για πολλαπλά πεδία αρχείων
// 
productRouter.post('/add',adminAuth,upload.fields([{name:'image1',maxCount:1},{name:'image2',maxCount:1},{name:'image3',maxCount:1},{name:'image4',maxCount:1}]),addProduct);
productRouter.get('/list',listProducts);
productRouter.post('/remove',adminAuth,removeProduct);
productRouter.post('/single',singleProduct);


export default productRouter