import { useEffect, useState } from "react";
import { fetchData } from "../services/api";
import "./DataList.css";

function DataList() {
    const [data, setData] = useState([]);
    const [summary, setSummary] = useState({});
    const [search, setSearch] = useState("");
    const [sortConfig, setSortConfig] = useState({ key: "", direction: "" });

    useEffect(() => {
        fetchData().then((res) => {
            const products = res?.products || [];

            const updatedProducts = products.map((item) => {
                const discountedPrice =
                    item.price * (1 - item.discountPercentage / 100);

                let status = "Out of Stock";
                if (item.stock > 10) status = "In Stock";
                else if (item.stock > 0) status = "Low Stock";

                let reviewScore = item.rating * (item.stock / 100);
                reviewScore = Math.min(reviewScore, 5);

                return {
                    ...item,
                    discountedPrice: Number(discountedPrice.toFixed(2)),
                    status,
                    reviewScore,
                };
            });

            setData(updatedProducts);

            const totalProducts = updatedProducts.length;

            const totalStock = updatedProducts.reduce(
                (acc, item) => acc + (item.stock || 0),
                0
            );

            const averagePrice =
                updatedProducts.reduce((acc, item) => acc + (item.price || 0), 0) /
                (updatedProducts.length || 1);

            setSummary({
                totalProducts,
                totalStock,
                averagePrice: averagePrice.toFixed(2),
            });
        });
    }, []);

    const handleSort = (key) => {
        let direction = "asc";
        if (sortConfig.key === key && sortConfig.direction === "asc") {
            direction = "desc";
        }
        setSortConfig({ key, direction });
    };

    const sortedData = [...data].sort((a, b) => {
        if (!sortConfig.key) return 0;

        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];

        if (typeof aVal === "number") {
            return sortConfig.direction === "asc" ? aVal - bVal : bVal - aVal;
        } else {
            return sortConfig.direction === "asc"
                ? aVal.toString().localeCompare(bVal.toString())
                : bVal.toString().localeCompare(aVal.toString());
        }
    });

    const filteredData = sortedData.filter((item) =>
        (item?.title || "").toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="container">
            <div className="summary">
                <div className="card">
                    <p>Total Products</p>
                    <h2>{summary.totalProducts}</h2>
                </div>
                <div className="card">
                    <p>Average Price</p>
                    <h2>₹ {summary.averagePrice}</h2>
                </div>
                <div className="card">
                    <p>Total Stock</p>
                    <h2>{summary.totalStock}</h2>
                </div>
            </div>

            <div className="search-box">
                <input
                    type="text"
                    placeholder="Search product..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <table className="table">
                <thead>
                    <tr>
                        <th onClick={() => handleSort("id")}>ID ⬍</th>
                        <th onClick={() => handleSort("title")}>Title ⬍</th>
                        <th onClick={() => handleSort("price")}>Price ⬍</th>
                        <th onClick={() => handleSort("discountedPrice")}>Discounted ⬍</th>
                        <th onClick={() => handleSort("status")}>Status ⬍</th>
                        <th onClick={() => handleSort("reviewScore")}>Review ⬍</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredData.map((item) => {
                        const statusClass = item.status.replace(/\s/g, "-");

                        return (
                            <tr key={item.id}>
                                <td>{item.id}</td>
                                <td className="title">{item.title}</td>
                                <td>₹ {item.price}</td>
                                <td className="highlight">₹ {item.discountedPrice}</td>
                                <td>
                                    <span className={`badge ${statusClass}`}>
                                        {item.status}
                                    </span>
                                </td>
                                <td>{item.reviewScore.toFixed(2)}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>

            {filteredData.length === 0 && (
                <p className="empty">No products found</p>
            )}
        </div>
    );
}

export default DataList;