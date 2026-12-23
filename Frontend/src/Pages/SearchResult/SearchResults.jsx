import React, { useContext } from "react";
import { useSearchParams } from "react-router-dom";
import { ShopContext } from "../../Context/ShopContext";
import Item from "../../Components/Customer/Item/Item";
import "./SearchResults.css";

const SearchResults = () => {

    const { all_product } = useContext(ShopContext);
    const [searchParams] = useSearchParams();

    const searchQuery = searchParams.get("q")?.trim().toLowerCase() || "";

    const filteredProducts = all_product.filter((product) =>
        product.name?.toLowerCase().includes(searchQuery)
    );

    return (
        <div className="search-results">

            <h2>Search Results</h2>

            <p className="search-results-count">
                {filteredProducts.length} products found for "{searchQuery}"
            </p>

            {filteredProducts.length > 0 ? (

                <div className="search-products">
                    {filteredProducts.map((item) => (
                        <Item
                            key={item.id}
                            id={item.id}
                            name={item.name}
                            image={item.image}
                            new_price={item.new_price}
                        />
                    ))}
                </div>

            ) : (

                <div className="no-search-results">
                    <h3>No Products Found!</h3>
                    <p>Try searching with a different product name.</p>
                </div>

            )}

        </div>
    );
};

export default SearchResults;