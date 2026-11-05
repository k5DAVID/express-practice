fetch('http://localhost:3000/expenses', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({
        title: 'Snacks',
        amount: 7
    })
})
.then((res) => res.json())
.then((data) => {
    console.log(data);
})
.catch((err) => console.log('failed:', err.message));