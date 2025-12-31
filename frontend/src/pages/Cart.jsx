import React, { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from '../components/Title';
import { assets } from '../assets/assets';
import CartTotal from '../components/CartTotal';

const Cart = () => {

  const { products, currency, cartItems, updateQuantity, navigate } = useContext(ShopContext);

  // για να παρουμε τα αντικειμενα που ειναι στο καλαθι
  const [cartData, setCartData] = useState([]);

  useEffect(() => {

    // Η React θέλει array, όχι nested objects και εγω στο shopcontext εχω cartItems = {"productId1": {"M": 2,"L": 1},"productId2": { "S": 1}}
    // Αυτό ΔΕΝ είναι εύχρηστο για render οποτε χρειαζομαι το if με τα products, το cartData είναι μόνο για UI
    // Το if (products.length > 0) είναι ΠΑΡΑ ΠΟΛΥ ΣΩΣΤΟ → αποτρέπει errors τύπου undefined.image
    // Τρέχει όταν: αλλάξει το καλάθι (cartItems), φορτώσουν τα προϊόντα (products)
    if (products.length > 0) {

      // κενός προσωρινός πίνακας που θα γεμίσει με τα προϊόντα του καλαθιού
      const tempData = [];

      // loop σε όλα τα keys (προϊόντα) του αντικειμένου cartItems
      for (const items in cartItems) {

        // loop στα sizes του κάθε προϊόν
        for (const item in cartItems[items]) {

          // εαν υπάρχει το προσθετεις στον προσωρινο πίνακα tempData
          if (cartItems[items][item] > 0) {
            tempData.push({
              // δημιουργείς ένα νέο αντικείμενο
              _id: items,
              size: item,
              quantity: cartItems[items][item] // ποσα είναι τα αντικειμενα
            })
          }
        }
      }

      // αποθηκευω τα αντικειμα που βρισκονται στον προσωρινο πινακα tempData στο cartData
      setCartData(tempData);
    }
  }, [cartItems, products])

  return (
    <div className='border-t pt-14'>

      <div className='text-2xl mb-3'>
        <Title text1={'YOUR'} text2={'CART'} />
      </div>

      <div>
        {
          cartData.map((item, index) => {

            // products πίνακας αντικειμένων που περιέχει όλα τα προϊόντα του καταστήματος, item είναι ένα από τα αντικείμενα του cartData, δηλαδή ένα προϊόν που υπάρχει μέσα στο καλάθι
            // .find() Επιστρέφει το πρώτο στοιχείο που ικανοποιεί μια συνθήκη
            // Από τον πίνακα products, βρες το προϊόν που έχει το ίδιο _id με αυτό που υπάρχει στο καλάθι
            const productData = products.find((product) => product._id === item._id);

            return (
              <div key={index} className='py-4 border-t border-b text-gray-700 grid grid-cols-[4fr_0.5fr_0.5] sm:grid-cols-[4fr_2fr_0.5fr] items-center gap-4'>

                <div className='flex items-start gap-6'>
                  <img className='w-16 sm:w-20' src={productData.image[0]} />

                  <div>
                    <p className='text-xs sm:text-lg font-medium'>{productData.name}</p>
                    <div className='flex items-center gap-5 mt-2'>
                      <p>{currency}{productData.price}</p>
                      <p className='px-2 sm:px-3 sm:py-1 border bg-slate-50'>{item.size}</p>
                    </div>
                  </div>
                </div>

                {/* Αν η τιμή του input είναι άδεια '' ή 0, τότε δεν κάνει τίποτα null, Αλλιώς, καλεί τη συνάρτηση updateQuantity */}
                <input onChange={(e) => e.target.value === '' || e.target.value === '0' ? null : updateQuantity(item._id, item.size, Number(e.target.value))} className='border max-w-10 sm:max-w-20 px-1 sm:px-2 py-1' type="number" min={1} defaultValue={item.quantity} />
                {/* καλεί το updateQuantity(), αλλά βάζει quantity = 0, Άρα ουσιαστικά αφαιρεί το προϊόν από το καλάθι */}
                <img onClick={() => updateQuantity(item._id, item.size, 0)} className='w-4 mr-4 sm:w-5 cursor-pointer' src={assets.bin_icon} />
              </div>
            )

          })
        }
      </div>


      <div className='flex justify-end my-20'>
        <div className='w-full sm:w-[450px]'>
          <CartTotal />

          <div className='w-full text-end'>
            <button onClick={() => navigate('/place-order')} className='bg-black text-white text-sm my-8 px-8 py-3'>PROCEED TO CKECKOUT</button>

          </div>

        </div>
      </div>


    </div>
  )
}

export default Cart
