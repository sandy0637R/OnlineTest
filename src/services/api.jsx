const URL = "https://script.google.com/macros/s/AKfycbyQViLLP8mxRy82r2JpE63x29FK2QGlQQsPylrI0UbAD2cOe-7AsJURs4TN0fUCVKX6/exec";

export const fetchData = async () => {
    const res = await fetch(URL);
    return res.json();
};