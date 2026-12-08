
fetch('http://localhost:3000/expenses/2', {
    method: 'PUT',
    headers: {'Content-Type' : 'application/json'},
    body: JSON.stringify({title:'dinner',amount:20})
})
.then((res) => res.json() )
.then((data) => {
    console.log(data);
})
.catch((err) => console.log('failed:', err.message));