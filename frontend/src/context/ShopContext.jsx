// φτιάχνεις ένα “context object” — ένα “δοχείο” δεδομένων που μπορεί να διαβαστεί από οποιοδήποτε component μέσα στην εφαρμογή, χωρίς να χρειάζεται prop passing

import { createContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from 'react-router-dom';
import axios from 'axios'

// Εδώ δημιουργείς ένα νέο context που θα χρησιμοποιήσεις παντού, συναρτηση της react που δημιουργει ενα “Context Object”
export const ShopContext = createContext();

const ShopContextProvider = (props) => {

    // λεφτα που χρησιμοποιουμε, delivery fee
    const currency = '$';
    const delivery_fee = 10;

    // Η Vite δίνει ένα αντικείμενο που λέγεται: import.meta.env, Αυτό το αντικείμενο περιέχει όλα τα environment variables που επιτρέπεται να δει το frontend
    // ΜΟΝΟ variables που ξεκινούν με VITE_ επιτρέπεται να περάσουν στο frontend
    const backendUrl = import.meta.env.VITE_BACKEND_URL
    // console.log('BACKEND URL FROM ENV:', backendUrl);


    // για την αναζητηση
    const [search, setSearch] = useState('');
    const [showSearch, setShowSearch] = useState(false);

    // εδω θα κανουμε display τα products μας που θα παρουμε απο το backend
    const [products, setProducts] = useState([]);
    // οταν εχει λογαριασμο καποιος στην σελιδα για να μοιραζεται παντου το token
    const [token, setToken] = useState('')

    // θα αποθηκευω τα προϊόντα που ο χρήστης προσθέτει στο καλάθι
    // το cartItems είναι ένα nested object με τη μορφή:
    //     cartItems = {
    //   [productId]: {
    //     [size]: quantity
    //   }
    // }
    const [cartItems, setCartItems] = useState({});

    // Το useNavigate() είναι React Router hook, σου επιστρέφει μια συνάρτηση (την navigate) που μπορείς να καλέσεις για να πας σε άλλη διαδρομή (route)
    // για το button του CKECKOUT
    const navigate = useNavigate();



    const addToCart = async (itemId, size) => {

        // structuredClone() είναι μια μοντέρνα JavaScript συνάρτηση που δημιουργεί ένα βαθύ αντίγραφο του αντικειμένου, ειναι για objects
        let cartData = structuredClone(cartItems);

        // αν δεν εχει επιλεχθει size alert, εχω φορτωσει το toast στο shopcontext
        if (!size) {
            toast.error('Select Product Size');
            return;
        }

        // Έλεγχος αν υπάρχει ήδη το προϊόν
        if (cartData[itemId]) {
            // Αν υπάρχει ήδη και το συγκεκριμένο μέγεθος
            if (cartData[itemId][size]) {
                cartData[itemId][size] += 1;
            }
            else {
                // Αν δεν υπάρχει (π.χ. πρώτη φορά που προσθέτεις “L”), δημιουργούμε το key και του δίνουμε τιμή 1
                cartData[itemId][size] = 1;
            }
        }
        // Αν το προϊόν δεν υπάρχει καθόλου
        else {
            // Δημιουργείς ένα νέο “υπο-αντικείμενο” για το προϊόν Π.χ.cartData = {"p1": {}}
            cartData[itemId] = {};
            // Μέσα σε αυτό το αντικείμενο προσθέτεις ένα property που είναι το μέγεθος, με τιμή 1, Π.χ cartData = {"p1": { "M": 1 }}
            cartData[itemId][size] = 1;
        }
        // Ενημέρωση του state, με το νέο ενημερωμένο καλάθι
        setCartItems(cartData);

        // αν το token υπαρχει
        if (token) {
            try {
                // χτυπαω το endpoint αυτο για να προσθεσω πραγματα στο καλαθι του χρήστη που αντιστοιχεί στο token (για αυτο στελνω το token στα headers) και στελνω item,μεγεθος
                await axios.post(backendUrl + '/api/cart/add', { itemId, size }, { headers: { token } })

            } catch (error) {
                console.log(error)
                toast.error(error.message)
            }
        }

    }


    // getCartCount Να επιστρέψει τον συνολικό αριθμό προϊόντων στο καλάθι, ανεξάρτητα από μέγεθος ή είδος
    const getCartCount = () => {
        let totalCount = 0;

        // loop στα keys του αντικειμένου cartItems, Δηλαδή το items θα παίρνει τις τιμές "item1", "item2", ...
        for (const items in cartItems) {

            // loop στο nested object, Το item εδώ είναι τα sizes (π.χ. M: 2, L: 1 )
            for (const item in cartItems[items]) {

                // Ελέγχει αν η ποσότητα (cartItems[items][item]) είναι πάνω από 0
                try {
                    if (cartItems[items][item] > 0) {
                        totalCount += cartItems[items][item];
                    }
                }
                catch (error) {

                }
            }
        }

        return totalCount;

    }


    // για να αλλαξουμε την ποσοτητα του καθε αντικειμενου στο καλαθι
    const updateQuantity = async (itemId, size, quantity) => {

        // ένα βαθύ αντίγραφο του αντικειμένου cartItems
        // παίρνεις ανεξάρτητο αντίγραφο που μπορείς να επεξεργαστείς ελεύθερα
        let cartData = structuredClone(cartItems);

        // ενημερώνεις το αντίγραφο cartData, ψάχνεις το προϊόν με το συγκεκριμένο itemId, βρίσκεις το size που έχει, και του αλλάζεις την τιμή σε quantity
        cartData[itemId][size] = quantity;

        // ενημερώνεις το state της React με το νέο αντικείμενο cartData
        setCartItems(cartData);


        if (token) {

            try {

                await axios.post(backendUrl + '/api/cart/update', { itemId, size, quantity }, { headers: { token } })

            } catch (error) {
                console.log(error)
                toast.error(error.message)
            }

        }

    }


    const getCartAmount = () => {

        // εδω θα κρατησω το τελικο ποσο
        let totalAmount = 0;

        // loop με βαση το id, το items είναι το _id του προϊόντος
        for (const items in cartItems) {
            // βρίσκεις το πλήρες αντικείμενο του προϊόντος (τιμή, όνομα κλπ) από τη λίστα products
            let itemInfo = products.find((product) => product._id === items);

            // Τώρα κάνεις loop στα μεγέθη που υπάρχουν για το συγκεκριμένο προϊόν
            for (const item in cartItems[items]) {
                try {
                    // προσθέτεις στο totalAmount την τιμή του προϊόντος × την ποσότητα για κάθε μέγεθος
                    if (cartItems[items][item] > 0) {
                        totalAmount += itemInfo.price * cartItems[items][item];
                    }
                }
                catch (error) {

                }
            }

        }
        return totalAmount;
    }

    // για να παρω τα products απο το backend
    const getProductsData = async () => {

        try {

            const response = await axios.get(backendUrl + '/api/product/list');
            if (response.data.success) {
                setProducts(response.data.products)
            }
            else {
                toast.error(response.data.message)
            }

        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }

    }

    // Ζητάω από το backend το cart του χρήστη που αντιστοιχεί στο token
    // Καλείται η getUserCart(token), Το token είναι: JWT string, που δημιουργήθηκε στο login, και αντιστοιχεί σε ΕΝΑΝ χρήστη
    const getUserCart = async (token) => {

        try {
            // Στέλνεις HTTP request στο backend, {} = το Body ειναι κενο
            const response = await axios.post(backendUrl + '/api/cart/get', {}, { headers: { token } })

            if (response.data.success) {
                // Το setCartItems γεμίζει ΑΚΡΙΒΩΣ με αυτά που είναι στη βάση
                setCartItems(response.data.cartData)
            }

        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }

    }

    // φορτωνει τα products με το που μπω στην σελιδα
    useEffect(() => {
        getProductsData()
    }, [])


    // refresh → ο χρήστης παραμένει logged in, admin / checkout συνεχίζουν κανονικά
    // token (state από ShopContext): είναι state της React, ζει μόνο στη μνήμη, ΧΑΝΕΤΑΙ σε refresh
    // Παράδειγμα: const [token, setToken] = useState(''), μόλις κάνεις refresh: token === ''
    useEffect(() => {
        // !token = δεν υπάρχει token στο React state και localStorage.getItem('token') = υπάρχει token αποθηκευμένο στον browser
        if (!token && localStorage.getItem('token')) {
            // Παίρνει το token από το localStorage, Το βάζει ξανά στο React state, Η React κάνει re-render, Όλα τα components πιστεύουν ξανά ότι ο χρήστης είναι logged in
            setToken(localStorage.getItem('token'))
            // για να παρουμε τα αντικειμενα στο καλαθι που αντιστοιχουν στον χρηστη
            getUserCart(localStorage.getItem('token'))
        }
    }, [])


    // για να εχουμε προσβαση σε ολα τα component
    const value = {
        products, currency, delivery_fee, search, setSearch, showSearch, setShowSearch, cartItems, setCartItems, addToCart, getCartCount, updateQuantity, getCartAmount, navigate, backendUrl, setToken, token
    }

    // Provider ένα React component που χρησιμοποιείς για να “μοιράσεις” δεδομένα, ιδιοτητα του ShopContext, στην συγκεκριμενη περιπτωση products, αφου αυτο εχουμε στο value
    return (
        <ShopContext.Provider value={value}>
            {/* Είναι όλα τα components που θα “τυλίξεις” μέσα στον Provider σου */}
            {props.children}
        </ShopContext.Provider>
    )


}

export default ShopContextProvider