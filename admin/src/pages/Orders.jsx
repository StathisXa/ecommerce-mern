import React from 'react'
import { useEffect } from 'react'
import { useState } from 'react'
import axios from 'axios'
import { backendUrl, currency } from '../App'
import { toast } from 'react-toastify'
import { assets } from '../assets/assets'

// token ως prop
const Orders = ({ token }) => {

  // orders → array από orders οπου κάθε order = ένα document από MongoDB δηλαδη μια παραγγελια
  const [orders, setOrders] = useState([])

  // συνάρτηση που: ελέγχει auth, χτυπά backend, αποθηκεύει αποτέλεσμα στο state
  const fetchAllOrders = async () => {

    // Αν δεν είμαι admin → δεν κάνω καν request για να ααποφεύγεις άχρηστα errors και προστασία frontend
    if (!token) {
      return null;
    }

    try {

      // api call για να παρουμε τα data μας, POST request, body: {}, headers: token → adminAuth middleware
      const response = await axios.post(backendUrl + '/api/order/list', {}, { headers: { token } })
      if (response.data.success) {
        // τα αποθηκεύω στο state, React κάνει re-render
        setOrders(response.data.orders)
      }
      else {
        toast.error(response.data.message)
      }

    } catch (error) {
      console.log(error)
      toast.error(error.message)
    }

  }

  // event → το change event από το <select> που αλλάζει το status, orderId → το _id της παραγγελίας που θέλουμε να ενημερώσουμε
  const statusHandler = async (event, orderId) => {
    try {

      // στέλνει POST request, body = { orderId, status: event.target.value }
      const response = await axios.post(backendUrl + '/api/order/status', { orderId, status: event.target.value }, { headers: { token } })

      if (response.data.success) {
        // Αν είναι επιτυχές, ξαναφορτώνουμε όλες τις παραγγελίες με την fetchAllOrders() για να δούμε την ενημερωμένη κατάσταση στο UI
        await fetchAllOrders()
      }

    } catch (error) {
      onsole.log(error)
      toast.error(error.message)
    }
  }


  // Θέλω: να φορτώσουν τα orders ΜΟΛΙΣ αποκτήσω token, αρα τρεχω την συναρτηση οταν παρω το token
  useEffect(() => {
    fetchAllOrders();
  }, [token])

  return (
    <div>

      <h3>Order Page</h3>

      <div>
        {
          // orders → array από orders οπου κάθε order = ένα document από MongoDB δηλαδη μια παραγγελια
          // map = “φτιάξε μου JSX για κάθε order”
          orders.map((order, index) => (
            // div key={index}> = αντιπροσωπεύει ΜΙΑ ΠΑΡΑΓΓΕΛΙΑ, είναι το “κουτί” της παραγγελίας
            <div className='grid grid-cols-1 sm:grid-[0.5fr_2fr_1fr] lg:grid-cols-[0.5fr_2fr_1fr_1fr_1fr] gap-3 items-start border-2 border-gray-200 p-5 md:p-8 my-3 md:my-4 text-xs sm:text-sm text-gray-700' key={index}>
              <img className='w-12' src={assets.parcel_icon} />

              <div>

                <div>
                  {/* order.items.map → προϊόντα μέσα στην παραγγελία */}
                  {/* order = μία παραγγελία, order.items = array προϊόντων άρα χρειάζεται δεύτερο map */}
                  {/* Δημιουργία orderData στο placeOrder, items → προϊόνταlet orderData = {address: formData,items: orderItems,amount: getCartAmount() + delivery_fee} */}
                  {/* item = ΟΛΟΚΛΗΡΟ product object item = {_id,name,price,image,size,quantity,...} */}
                  {order.items.map((item, index) => {
                    // είμαι στο ΤΕΛΕΥΤΑΙΟ προϊόν αυτής της παραγγελίας
                    if (index === order.items.length - 1) {
                      return <p className='py-0.5' key={index}> {item.name} x {item.quantity} <span> {item.size} </span></p>
                    }
                    else {
                      return <p className='py-0.5' key={index}> {item.name} x {item.quantity} <span> {item.size} ,</span></p>
                    }
                  })}
                </div>

                <p className='mt-3 mb-2 font-medium'>{order.address.firstName + " " + order.address.lastName}</p>

                <div>
                  <p>{order.address.street + ","}</p>
                  <p>{order.address.city + ", " + order.address.state + ", " + order.address.country + ", " + order.address.zipcode}</p>
                </div>
                <p>{order.address.phone}</p>
              </div>

              <div>
                <p className='text-sm sm:text-[15px]'>Items : {order.items.length}</p>
                <p className='mt-3'>Method : {order.paymentMethod}</p>
                <p>Payment : {order.payment ? "Done" : "Pending"}</p>
                <p>Date : {new Date(order.date).toLocaleDateString()}</p>
              </div>

              <p className='text-sm sm:text-[15px]'>{currency} {order.amount}</p>
              <select onChange={(event)=>statusHandler(event, order._id)} value={order.status} className='p-2 font-semibold'>
                <option value="Order Placed">Order Placed</option>
                <option value="Packing">Packing</option>
                <option value="Shipped">Shipped</option>
                <option value="Out for delivery">Out for delivery</option>
                <option value="Delivered">Delivered</option>
              </select>

            </div>
          ))
        }
      </div>

    </div>
  )
}

export default Orders