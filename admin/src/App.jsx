import React, { useEffect } from 'react'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import { Routes, Route } from 'react-router-dom'
import Add from './pages/Add'
import List from './pages/List'
import Orders from './pages/Orders'
import Login from './components/Login'
import { useState } from "react";
import { ToastContainer } from 'react-toastify';

// feature της Vite, όλα τα enviroment variables που ξεκινανε με VITE_ γίνονται διαθεσιμα στο front μέσω import.meta.env
// την κανουμε export για να την χρησιμοποιησουμε σε αλλα components (π.χ.Login για το authenticator)
export const backendUrl = import.meta.env.VITE_BACKEND_URL

export const currency = '$'

const App = () => {

  // setToken τη δινει στο LOgin σαν prop και το child,δηλαδη το const Login = ({ setToken }) θα μπορει να την κάνει, setToken("neoToken")
  const [token, setToken] = useState(localStorage.getItem('token') ? localStorage.getItem('token') : '');

  // Το useEffect είναι μια συνάρτηση που τρέχει "παρενέργειες" (side effects) μέσα σε ένα component
  // παρενεργειες π.χ.:να φορτώσεις δεδομένα, να αλλάξεις το state, να κάνεις subscribe/unsubscribe, να αλλάξεις τον τίτλο του tab, ή να καλέσεις μια API
  // Το κενό array [] σημαίνει: Τρέξε αυτό το effect μόνο μία φορά, όταν το component φορτωθεί, αν ειχε καποια τιμη μεσα θα καθοριει ποτε θα ξανατρεξει
  useEffect(() => {
    // κραταμε το τοκεν στο Localstorage δεν θα κανεις logout καθε φορα που κανεις refresh την σελιδα
    localStorage.setItem('token', token);
  }, [token])


  return (
    <div className='bg-gray-50 min-h-screen'>

      {/* container για ολα τα popup μηνυματα (toast), απο react-toastify */}
      <ToastContainer />

      {/* <Login setToken={setToken} /> = στο Login δινουμε ενα key setToken,που αυτη ισουτε με την συναρτηση setToken μεσα στα {} */}
      {/* <Login setToken={setToken} /> είνα το Parent μας */}
      {/* οταν ο χρηστης κανει login, θα καλέσει setToken(response.data.token) */}
      {token === "" ? <Login setToken={setToken} /> : <div>

        <Navbar setToken={setToken} />

        <hr />

        <div className='flex w-full'>
          <Sidebar />

          <div className='w-[70%] mx-auto ml-[max(5vw,25px)] my-8 text-gray-600 text-base'>
            <Routes>
              <Route path='/add' element={<Add token={token} />} />
              <Route path='/list' element={<List token={token} />} />
              <Route path='/orders' element={<Orders token={token} />} />
            </Routes>
          </div>
        </div>

      </div>

      }

    </div>

  )
}

export default App