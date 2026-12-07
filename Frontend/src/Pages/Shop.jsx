import React from 'react'
import Hero from '../Components/Customer/Hero/Hero';
import Popular from '../Components/Customer/Popular/Popular';
import Offers from '../Components/Customer/Offers/Offers';
import NewCollections from '../Components/Customer/NewCollections/NewCollections';
import Assistent from '../Components/Common/Assistent/Assistent';
import ReviewsSlider from "../Components/Common/ReviewsSlider/ReviewsSlider";

const Shop = () => {
  return (
    <div>
      <Hero/>
      <Popular/>
      <Offers/>
      <NewCollections/>
      <ReviewsSlider/>
      <Assistent/>
    </div>
  )
}
export default Shop;