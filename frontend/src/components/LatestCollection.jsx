import React, { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from '../components/Title'
import ProductItem from './ProductItem';

const LatestCollection = () => {

    // θα παρουμε τα products data χρησομποιωντας το context APi, με το useContext hook
    const { products } = useContext(ShopContext);

    // θα αποθηκευσουμε τα 10 τελευταια products 
    const [latestProducts, setLatestProducts] = useState([]);

    // Το useEffect είναι μια συνάρτηση που τρέχει "παρενέργειες" (side effects) μέσα σε ένα component
    // παρενεργειες π.χ.:να φορτώσεις δεδομένα, να αλλάξεις το state, να κάνεις subscribe/unsubscribe, να αλλάξεις τον τίτλο του tab, ή να καλέσεις μια API
    // Το κενό array [] σημαίνει: Τρέξε αυτό το effect μόνο μία φορά, όταν το component φορτωθεί, αν ειχε καποια τιμη μεσα θα καθοριει ποτε θα ξανατρεξει
    useEffect(() => {
        setLatestProducts(products.slice(0, 10));
    }, [products])

    return (
        <div className='my-10'>
            <div className='text-center py-8 text-3xl'>
                <Title text1={'LATEST'} text2={'COLLECTIONS'} />
                <p className='w-3/4 m-auto text-xs sm:text-sm md:text-base text-gray-600'>
                    Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the.
                </p>
            </div>

            {/* Rendering products */}
            <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6'>
                {
                    //  στην map μεχρι 3 μεταβλητες, 1τη value (ή item) Το τρέχον στοιχείο του πίνακα, 2τερη index Η θέση του στοιχείου, 3το array Ο ίδιος ο πίνακας που κάνεις .map() πάνω του (προαιρετικό)
                    latestProducts.map((item,index) => (
                        // Το key είναι ειδικό prop στη React, να ξεχωρίζει ποιο element είναι ποιο, να μπορεί να κάνει efficient updates όταν αλλάζει ο πίνακας
                        <ProductItem key={index} id={item._id} image={item.image} name={item.name} price={item.price}/>
                    ))
                }
            </div>

        </div>
    )
}

export default LatestCollection
