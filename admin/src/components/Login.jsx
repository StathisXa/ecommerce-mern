import axios from 'axios'
import React, { useState } from 'react'
import { backendUrl } from '../App';
import { toast } from 'react-toastify';

// ({ setToken }) = Destructuring -> παρε το prop στο child
// Χωρις Destructuring: σου δινω ενα κουτι (props), και μεσα στο κουτι γράφει "setToken", για να το παρεις, πρεπει να ανοιξεις το κουτι -> props.setToken
// Με Destructuring: Σου δινω το κουτι και μου λες: Βγάλε μου μονο το αντικειμενο που γραφει setToken
// const Login = ({ setToken }) είνα το child μας
// Παράδειγμα:
// const user = { name: "John", age: 20 };
// // Χωρίς destructuring
// const name1 = user.name;
// // Με destructuring
// const { name } = user;


const Login = ({ setToken }) => {

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const onSubmitHandler = async (e) => {

        try {
            // σταματαει το default refresh του form
            e.preventDefault();
            // στελνει post στο backend
            const response = await axios.post(backendUrl + '/api/user/admin', { email, password })

            if (response.data.success) {
                // setToken("neoToken") θα γινει στο App.jsx
                setToken(response.data.token)
            }
            else {
                toast.error(response.data.message)
            }

        }
        catch (error) {
            console.log(error);
            toast.error(error.message);
        }

    }

    return (
        <div className='min-h-screen flex items-center justify-center w-full'>

            <div className='bg-white shadow-md rounded-lg px-8 py-6 max-w-md'>
                <h1 className='test-2xl font-bold mb-4'>Admin Panel</h1>
                <form onSubmit={onSubmitHandler}>
                    <div className='mb-3 min-w-72'>
                        <p className='text-sm font-medium text-gray-700 mb-2'>Email Address</p>
                        <input onChange={(e) => setEmail(e.target.value)} value={email} className='rounded-md w-full px-3 py-2 border border-gray-300 outline-none' type="email" placeholder='your@email.com' required />
                    </div>

                    <div className='mb-3 min-w-72'>
                        <p className='text-sm font-medium text-gray-700 mb-2'>Password</p>
                        <input onChange={(e) => setPassword(e.target.value)} value={password} className='rounded-md w-full px-3 py-2 border border-gray-300 outline-none' type="password" placeholder='Enter your password' required />
                    </div>

                    <button className='mt-2 w-full py-2 px-4 rounded-md text-white bg-black' type='submit'>Login</button>
                </form>
            </div>

        </div>
    )
}

export default Login