const bcrypt = require('bcryptjs');
async function run() {
    const hash = await bcrypt.hash('my password', 10);
   const right = await bcrypt.compare('my password', hash);
   const wrong =await bcrypt.compare('wrong guess', hash);
    console.log(right,wrong);
}
run();