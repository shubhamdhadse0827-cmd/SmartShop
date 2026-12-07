import React from 'react'
import "./Popular.css"
import Item from '../Item/Item'
import { ShopContext } from '../../../Context/ShopContext';
import { useContext } from 'react';
const Popular = () => {
  const {all_product} = useContext(ShopContext);

  return (
    <div className='popular'>
        <h1>POPULAR IN WOMENS</h1>
        <hr />
        <div className="popular-item">
            { all_product
              .filter(item => item.category?.toLowerCase() === "women")
              .slice(0, 4)
              .map((item) => {
                return (
                  <Item
                    key={item.id}
                    id={item.id}
                    name={item.name}
                    image={item.image}
                    new_price={item.new_price}
                  />
                );
              })
            }
        </div>
    </div>
  )
}

export default Popular