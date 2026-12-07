import React, { useContext } from 'react';
import "./NewCollections.css";
import Item from "../Item/Item";
import { ShopContext } from '../../../Context/ShopContext';

const NewCollections = () => {
  const { all_product } = useContext(ShopContext);

  return (
    <div className='newCollections'>
        <h1>NEW COLLECTION</h1><hr/>

        <div className="collection">
            {[...all_product]
              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
              .slice(0, 8)
              .map((item) => (
                <Item
                  key={item.id}
                  id={item.id}
                  name={item.name}
                  image={item.image}
                  new_price={item.new_price}
                />
              ))
            }
        </div>
    </div>
  )
}

export default NewCollections   