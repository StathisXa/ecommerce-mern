import React, { useContext, useState } from 'react'
import Title from '../components/Title';
import CartTotal from '../components/CartTotal';
import { assets } from '../assets/assets';
import { ShopContext } from '../context/ShopContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const PlaceOrder = () => {

  // μεθοδος που θα πληρωσουμε, παραδειγμα:cod=cash on delivery
  const [method, setMethod] = useState('cod');
  const { navigate, backendUrl, token, cartItems, setCartItems, getCartItems, getCartAmount, delivery_fee, products } = useContext(ShopContext);

  // object state που περιέχει όλα τα input values της φόρμας checkout
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    street: '',
    city: '',
    state: '',
    zipcode: '',
    country: '',
    phone: ''
  })

  const onChangeHandler = (event) => {
    // name attribute του input: <input name="firstName" />, <input name="email" /> κτλ
    // Ό,τι πληκτρολογεί ο χρήστης
    const name = event.target.name;
    const value = event.target.value;

    // Ενημερώνεις το state σωστά, data = το προηγούμενο state, ...data = κρατάς ΟΛΑ τα υπόλοιπα πεδία, [name]: value = ενημερώνεις μόνο το input που άλλαξε
    setFormData(data => ({ ...data, [name]: value }))

  }

  // πατας το Place Order = Σταματάς το default submit, Μετατρέπεις το cartItems (object) σε orderItems (array), Χτίζεις το orderData
  // Στέλνεις request στο backend, Καθαρίζεις το cart, Redirect στα orders
  const onSubmitHandler = async (event) => {
    // Χωρίς αυτό: η σελίδα θα έκανε refresh, θα έχανες state, θα έσπαγε το checkout
    event.preventDefault()

    try {

      // πίνακας που θα μπουν όλα τα προϊόντα του καλαθιού, Σε μορφή που μπορεί να αποθηκευτεί στη βάση
      let orderItems = []

      // Loop στο cartItems (1ο επίπεδο – προϊόντα), items = productId, cartItems = {productId1: { M: 2, L: 1 },productId2: { XL: 1 }}
      for (const items in cartItems) {
        // Loop στα sizes (2ο επίπεδο), item = size (π.χ. "M"), cartItems[items][item] = quantity
        for (const item in cartItems[items]) {
          // Έλεγχος ποσότητας, Αν η ποσότητα είναι 0: το προϊόν θεωρείται αφαιρεμένο, ΔΕΝ μπαίνει στο order
          if (cartItems[items][item] > 0) {
            // Παίρνεις τα στοιχεία του προϊόντος
            // products.find(...) → βρίσκεις το προϊόν, structuredClone(...) → copy, όχι reference (Δεν πειράζεις το original products state)
            // products = Είναι πίνακας με ΟΛΑ τα προϊόντα του shop, Κάθε στοιχείο είναι object
            const itemInfo = structuredClone(products.find(product => product._id === items))

            // Έλεγχος ασφαλείας, Αν για κάποιο λόγο: το προϊόν δεν υπάρχει, η λίστα δεν έχει φορτώσει ακόμα → αποφεύγεις crash
            if (itemInfo) {
              // Προσθέτεις πληροφορίες παραγγελίας
              itemInfo.size = item
              itemInfo.quantity = cartItems[items][item]

              // Προσθήκη στο orderItems, Μαζεύεις ΟΛΑ τα προϊόντα σε έναν array
              orderItems.push(itemInfo)
            }

          }
        }
      }

      // console.log(orderItems); για να δω αν δουλευει η λογικη

      // Δημιουργία orderData, address → φόρμα checkout, items → προϊόντα, amount → σύνολο + μεταφορικά
      let orderData = {
        address: formData,
        items: orderItems,
        amount: getCartAmount() + delivery_fee
      }

      // Επιλογή τρόπου πληρωμής
      switch (method) {

        // API Calls for COD
        // περίπτωση COD
        case 'cod':
          // Στέλνεις: body → orderData, headers → token, Το backend: κάνει jwt.verify, βρίσκει user, αποθηκεύει order
          const response = await axios.post(backendUrl + '/api/order/place', orderData, { headers: { token } })

          // Αν επιτυχία
          if (response.data.success) {
            // Καθαρίζεις το cart
            setCartItems({})
            // Redirect
            navigate('/orders')
          }
          else {
            toast.error(response.data.message)
          }
          break;


        case 'stripe':
          // Στέλνεις: body → orderData, headers → token, Το backend: κάνει jwt.verify, βρίσκει user, αποθηκεύει order
          const responseStripe = await axios.post(backendUrl + '/api/order/stripe', orderData, { headers: { token } })

          // Αν επιτυχία
          if (responseStripe.data.success) {

            // Παίρνουμε το session_url που επέστρεψε το backend (η Stripe checkout σελίδα)
            const { session_url } = responseStripe.data
            // Κάνουμε redirect τον χρήστη στη σελίδα πληρωμής της Stripe
            window.location.replace(session_url)
          }
          else {
            toast.error(responseStripe.data.message)
          }
          break;



        // Αν η τιμή του method: δεν ταιριάζει με ΚΑΝΕΝΑ case, τότε: μπαίνει στο default
        default:
          break;
      }

    } catch (error) {
      console.log(error)
      toast.error(error.message)
    }

  }


  return (
    <form onSubmit={onSubmitHandler} className='flex flex-col sm:flex-row justify-between gap-4 pt-5 sm:pt-14 min-h-[80vh] border-t'>

      {/* Left Side */}
      <div className='flex flex-col gap-4 w-full sm:max-w-[480px]'>

        <div className='text-xl smLtext-2xl my-3'>
          <Title text1={'DELIVERY'} text2={'INFORMATION'} />
        </div>
        <div className='flex gap-3'>
          <input required onChange={onChangeHandler} name='firstName' value={formData.firstName} className='border border-gray-300 rounded py-1.5 px-3.5 w-full' type="text" placeholder='First name' />
          <input required onChange={onChangeHandler} name='lastName' value={formData.lastName} className='border border-gray-300 rounded py-1.5 px-3.5 w-full' type="text" placeholder='Last name' />
        </div>

        <input required onChange={onChangeHandler} name='email' value={formData.email} className='border border-gray-300 rounded py-1.5 px-3.5 w-full' type="email" placeholder='Email address' />
        <input required onChange={onChangeHandler} name='street' value={formData.street} className='border border-gray-300 rounded py-1.5 px-3.5 w-full' type="text" placeholder='Street' />

        <div className='flex gap-3'>
          <input required onChange={onChangeHandler} name='city' value={formData.city} className='border border-gray-300 rounded py-1.5 px-3.5 w-full' type="text" placeholder='City' />
          <input required onChange={onChangeHandler} name='state' value={formData.state} className='border border-gray-300 rounded py-1.5 px-3.5 w-full' type="text" placeholder='State' />
        </div>

        <div className='flex gap-3'>
          <input required onChange={onChangeHandler} name='zipcode' value={formData.zipcode} className='border border-gray-300 rounded py-1.5 px-3.5 w-full' type="number" placeholder='Zipcode' />
          <input required onChange={onChangeHandler} name='country' value={formData.country} className='border border-gray-300 rounded py-1.5 px-3.5 w-full' type="text" placeholder='Country' />
        </div>

        <input required onChange={onChangeHandler} name='phone' value={formData.phone} className='border border-gray-300 rounded py-1.5 px-3.5 w-full' type="number" placeholder='Phone' />

      </div>


      {/* Right Side */}
      <div className='mt-8'>

        <div className='mt-8 min-w-80'>
          <CartTotal />
        </div>

        <div className='mt-12'>
          <Title text1={'PAYMENT'} text2={'METHOD'} />
          {/* Payment Method Selection */}
          <div className='flex gap-3 flex-col lg:flex-row'>
            <div onClick={() => setMethod('stripe')} className='flex items-center gap-3 border p-2 px-3 cursor-pointer'>
              <p className={`min-w-3.5 h-3.5 border rounded-full ${method === 'stripe' ? 'bg-green-400' : ''}`}></p>
              <img className='h-5 mx-4' src={assets.stripe_logo} />
            </div>

            <div onClick={() => setMethod('razorpay')} className='flex items-center gap-3 border p-2 px-3 cursor-pointer'>
              <p className={`min-w-3.5 h-3.5 border rounded-full ${method === 'razorpay' ? 'bg-green-400' : ''}`}></p>
              <img className='h-5 mx-4' src={assets.razorpay_logo} />
            </div>

            <div onClick={() => setMethod('cod')} className='flex items-center gap-3 border p-2 px-3 cursor-pointer'>
              <p className={`min-w-3.5 h-3.5 border rounded-full ${method === 'cod' ? 'bg-green-400' : ''}`}></p>
              <p className='text-gray-500 text-sm font-medium mx-4'>CASH ON DELIVERY</p>
            </div>
          </div>

          <div className='w-full text-end mt-8'>
            <button type='submit' className='bg-black text-white px-16 py-3 text-sm'>PLACE ORDER</button>
          </div>

        </div>

      </div>


    </form>
  )
}

export default PlaceOrder
