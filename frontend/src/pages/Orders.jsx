import React, { useContext } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from '../components/Title';
import { useState } from 'react';
import { useEffect } from 'react';
import axios from 'axios';

const Orders = () => {

  const { backendUrl, token, currency } = useContext(ShopContext);


  // Παίρνεις όλα τα orders του χρήστη, σπας τα items τους σε ένα flat array, τους προσθέτεις πληροφορίες του order και τα αποθηκεύεις στο state για να τα εμφανίσεις εύκολα στο UI
  // orderData → array που ΘΑ ΕΜΦΑΝΙΣΕΙΣ στο UI, εδώ δεν αποθηκεύεις orders, αποθηκεύεις items από orders
  const [orderData, setorderData] = useState([])

  // Η συνάρτηση που φορτώνει τα orders
  const loadOrderData = async () => {

    try {
      // Αν δεν υπάρχει token: ο χρήστης δεν είναι logged in, δεν έχει νόημα να χτυπήσεις το endpoint
      if (!token) {
        return null;
      }

      // API call στο backend, POST /api/order/userorders, Body: {} (δεν χρειάζεσαι τίποτα), Headers: { token }
      const response = await axios.post(backendUrl + '/api/order/userorders', {}, { headers: { token } })
      // Έλεγχος επιτυχίας
      if (response.data.success) {
        // flat list, Θα περιέχει ΟΛΑ τα items από ΟΛΑ τα orders, Κάθε στοιχείο = ένα προϊόν
        let allOrdersItem = []
        // Loop στα orders οπου orders = array από orders, Κάθε order έχει: {items: [...],status,payment,paymentMethod,date}
        response.data.orders.map((order) => {
          // Loop στα items κάθε order, Κάθε item είναι προϊόν (με size, quantity, κλπ)
          order.items.map((item) => {
            // Προσθέτεις metadata του order στο item, κολλάς μέσα στο item δεδομένα που ανήκουν στο order
            item['status'] = order.status
            item['payment'] = order.payment
            item['paymentMethod'] = order.paymentMethod
            item['date'] = order.date
            // Προσθήκη στο flat array, δλδ θα ειναι [{ name, price, size, quantity, status, payment, date },{ name, price, size, quantity, status, payment, date },...]
            allOrdersItem.push(item)
          })
        })
        // Αποθήκευση στο state (με reverse), reverse(): Φέρνει τα πιο πρόσφατα πρώτα
        setorderData(allOrdersItem.reverse());
      }

    } catch (error) {
      console.log(error)
      toast.error(error.message)
    }

  }

  // Εκτελείται: όταν φορτώσει το componen, όταν αλλάξει το token
  useEffect(() => {
    loadOrderData()
  }, [token])


  return (
    <div className='text-2xl'>

      <div className='text-2xl'>
        <Title text1={'MY'} text2={'ORDERS'} />
      </div>

      <div>
        {
          orderData.slice(1, 4).map((item, index) => (
            <div key={index} className='py-4 border-t border-b text-gray-700 flex flex-col md:flex-row md:items-center md:justify-between gap-4' >
              <div className='flex items-start gap-6 text-sm'>
                <img className='w-16 sm:w-20' src={item.image[0]} />

                <div>
                  <p className='sm:text-base font-medium'>{item.name}</p>
                  <div className='flex items-center gap-3 mt-1 text-base text-gray-700'>
                    <p>{currency}{item.price}</p>
                    <p>Quantity: {item.quantity}</p>
                    <p>Size: {item.size}</p>
                  </div>
                  <p className='mt-1'>Date: <span className='text-gray-400'>{new Date(item.date).toDateString()}</span></p>
                  <p className='mt-1'>Payment: <span className='text-gray-400'>{item.paymentMethod}</span></p>
                </div>

              </div>

              <div className='md:w-1/2 flex justify-between'>
                <div className='flex items-center gap-2'>
                  <p className='min-w-2 h-2 rounded-full bg-green-500'></p>
                  <p className='test-sm md:text-base'>{item.status}</p>
                </div>
                <button onClick={loadOrderData} className='border px-4 py-2 text-sm font-medium rounded-sm'>Track Order</button>
              </div>

            </div>
          ))
        }
      </div>

    </div>
  )
}

export default Orders
