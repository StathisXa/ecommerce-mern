import React from 'react'
import { useContext } from 'react'
import { ShopContext } from '../context/ShopContext'
// React Router hook, Διαβάζει τα query params από το URL
import { useSearchParams } from 'react-router-dom'
import { useEffect } from 'react'
import { toast } from 'react-toastify'
import axios from 'axios'

const Verify = () => {

    const { navigate, token, setCartItems, backendUrl } = useContext(ShopContext)
    // searchParams → αντικείμενο για να διαβάσεις query params
    const [searchParams, setSearchParams] = useSearchParams()

    // Παίρνεις τα δεδομένα που έστειλε η Stripe Από URL (υπαρχει πολυ καλυτερος τροπος, αυτος δεν ειναι σειφ αλλα ειναι γρηγορος)
    const success = searchParams.get('success')
    const orderId = searchParams.get('orderId')

    const verifyPayment = async () => {

        try {

            if (!token) {
                return null;
            }

            const response = await axios.post(backendUrl + '/api/order/verifyStripe', { success, orderId }, { headers: { token } })

            // Αν Πληρωμή OK
            if (response.data.success) {
                // Καθαρίζεις cart στο frontend
                setCartItems({})
                // Redirect στη σελίδα orders
                navigate('/orders')
            }
            else {
                // Ο χρήστης επιστρέφει στο καλάθι να ξαναδοκιμάσει
                navigate('/cart')
            }

        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }

    }


    // verifyPayment() Τρέχει όταν αποκτήσει token
    useEffect(() => {
        verifyPayment()
    }, [token])

    return (
        <div>

        </div>
    )
}

export default Verify