import { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import { assets } from '../assets/assets';
import { useLocation } from 'react-router-dom';

const SearchBar = () => {

    // αυτα θα χρησιμοποιησουμε απο το ShopContext
    const { search, setSearch, showSearch, setShowSearch } = useContext(ShopContext);
    const [visible, setVisible] = useState(false);

    // useLocation είναι hook που σου δίνει πληροφορίες για τη τρέχουσα διεύθυνση (URL) της εφαρμογής σου
    // το χρησιμοποιουμε για να παρουμε το url για να εχουμε το search μονο στο collection
    const location = useLocation();

    useEffect(() => {
        if (location.pathname.includes('collection')) {
            setVisible(true);
        }
        else {
            setVisible(false);
        }
    }, [location])

    // operator αν το showSearch και visivle ειναι true τοτε γυρνα το component αλλιως null
    return showSearch && visible ? (
        <div className='border-t border-b bg-gray-50 text-center'>

            <div className='inline-flex items-center justify-center border border-gray-400 px-5 py-2 my-2 mx-3 rounded-full w-3/4 sm:w-1/2'>
                <input value={search} onChange={(e) => setSearch(e.target.value)} className='flex-1 outline-none bg-inherit text-sm' type="text" placeholder='Search' />
                <img className='w-4' src={assets.search_icon} />
            </div>
            <img onClick={() => setShowSearch(false)} className='inline w-3 cursor-pointer' src={assets.cross_icon} />

        </div>
    ) : null
}

export default SearchBar
