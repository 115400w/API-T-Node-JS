const axios = require('axios');
const chalk = require('chalk');

const CONFIG = {
    API_URL: "API_HERE",
    METHOD: "POST",

    PAYLOAD: {
        type: "TYPE_HERE",
        username: "message_here"
    },

    TIMES: 4500,
    MANUAL_DELAY: 0.3,

    USER_AGENT: ""
};

const defaultUA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36";

async function printHeader() {
    console.log(chalk.white.bold("=".repeat(80)));
    console.log(chalk.white.bold(" API-T".center(80)));
    console.log(chalk.white.bold("=".repeat(80)));
    console.log("");
}

async function main() {
    await printHeader();

    console.log(chalk.white(`Target : ${CONFIG.API_URL}`));
    console.log(chalk.white(`Method : ${CONFIG.METHOD}`));
    console.log(chalk.white(`Times  : ${CONFIG.TIMES}`));
    console.log(chalk.white(`Delay  : ${CONFIG.MANUAL_DELAY}s fixed`));
    console.log(chalk.white("-".repeat(90)));

    const headers = {
        "User-Agent": CONFIG.USER_AGENT || defaultUA
    };

    let successCount = 0;
    const startTime = Date.now();

    for (let i = 1; i <= CONFIG.TIMES; i++) {
        try {
            const response = await axios.post(CONFIG.API_URL, CONFIG.PAYLOAD, { 
                headers, 
                timeout: 10000 
            });

            if ([200, 201, 202, 204].includes(response.status)) {
                console.log(`${chalk.green(" | ")} ${CONFIG.METHOD.padEnd(8)} | ${CONFIG.API_URL.slice(0,55).padEnd(55)} | ${chalk.green("Success")} | ${i}/${CONFIG.TIMES}`);
                successCount++;
            } else {
                console.log(`${chalk.red(" | ")} ${CONFIG.METHOD.padEnd(8)} | ${CONFIG.API_URL.slice(0,55).padEnd(55)} | ${chalk.red("Failed")} | Status: ${response.status} | ${i}/${CONFIG.TIMES}`);
            }
        } catch (error) {
            let msg = chalk.yellow("Error");
            if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
                msg = chalk.red("Connection Failed");
            } else if (error.code === 'ETIMEDOUT') {
                msg = chalk.yellow("Timeout");
            } else {
                msg = chalk.yellow(`Error: ${error.message?.slice(0, 50) || 'Unknown'}`);
            }

            console.log(`${chalk.yellow("| ? |")} ${CONFIG.METHOD.padEnd(8)} | ${CONFIG.API_URL.slice(0,55).padEnd(55)} | ${msg} | ${i}/${CONFIG.TIMES}`);
        }

        if (i !== CONFIG.TIMES) {
            await new Promise(resolve => setTimeout(resolve, CONFIG.MANUAL_DELAY * 1000));
        }
    }

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(chalk.white("\n" + "=".repeat(90)));
    console.log(chalk.green(`Complete. ${successCount}/${CONFIG.TIMES} | Method: ${CONFIG.METHOD} | Duration: ${duration}s`));
    console.log(chalk.white("=".repeat(90)));
}

printHeader().then(() => main()).catch(err => {
    console.log(chalk.red(`\nUnexpected error: ${err.message}`));
});
