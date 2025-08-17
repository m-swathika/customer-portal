const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const request = require("request");
const X2JS = require("x2js");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());

app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    next();
});

// Test endpoint
app.get("/test", (req, res) => {
    res.json({ message: "Backend is running!", timestamp: new Date().toISOString() });
});

// SOAP Login endpoint only
app.post("/custlogin", (req, res) => {
    const { username, password } = req.body;

const soapBody = `

<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZFM_CUST_SWA>
         <!-- Input: Customer ID -->
         <IV_CUST_ID>${username}</IV_CUST_ID>
         <!-- Input: Password -->
         <IV_PASSWORD>${password}</IV_PASSWORD>
      </urn:ZFM_CUST_SWA>
   </soapenv:Body>
</soapenv:Envelope>

    `;

    const options = {
    method: 'POST',
    url: 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zservice_swa?sap-client=100',
    headers: {
        'Content-Type': 'text/xml;charset=UTF-8',
        'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
        'Cookie': 'sap-usercontext=sap-client=100'
    },
    body: soapBody,
    timeout: 10000 // Wait 10 seconds instead of default ~2s
};


    request(options, (error, response, body) => {
        if (error) {
            console.error("Request error:", error);
            return res.status(500).send({ error: "Request failed" });
        }

        const x2js = new X2JS();
        const jsonResponse = x2js.xml2js(body);
        res.send(jsonResponse);
    });
});

app.post("/custprofile", (req, res) => {
    const { username } = req.body;
    
    console.log("Fetching customer profile for:", username);

const soapBody = `

<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZFM_CUST_PROFILE_SWA>
         <!-- Input: Customer ID -->
         <IV_CUST_ID>${username}</IV_CUST_ID>
      </urn:ZFM_CUST_PROFILE_SWA>
   </soapenv:Body>
</soapenv:Envelope>

    `;

    const options = {
    method: 'POST',
    url: 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zservices_cust_profile?sap-client=100',
    headers: {
        'Content-Type': 'text/xml;charset=UTF-8',
        'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
        'Cookie': 'sap-usercontext=sap-client=100'
    },
    body: soapBody,
    timeout: 10000 // Wait 10 seconds instead of default ~2s
};


    request(options, (error, response, body) => {
        if (error) {
            console.error("Request error:", error);
            return res.status(500).send({ error: "Request failed" });
        }

        console.log("Profile response status:", response.statusCode);
        console.log("Profile response body:", body.substring(0, 500) + "...");

        const x2js = new X2JS();
        const jsonResponse = x2js.xml2js(body);
        console.log("Profile JSON response:", JSON.stringify(jsonResponse, null, 2));
        res.send(jsonResponse);
    });
});

app.post("/custinquiry", (req, res) => {
    const { username } = req.body;
 
    const soapBody = `
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZFM_CUST_INQUIRY_SWA>
         <IV_KUNNR>${username}</IV_KUNNR>
      </urn:ZFM_CUST_INQUIRY_SWA>
   </soapenv:Body>
</soapenv:Envelope>
`;
 
 
    const options = {
        method: 'POST',
        url: 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zservice_cust_inquiry_swa?sap-client=100',
        headers: {
            'Content-Type': 'text/xml;charset=UTF-8',
            'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
            'Cookie': 'sap-usercontext=sap-client=100'
        },
        body: soapBody
    };
 
    request(options, (error, response, body) => {
        if (error) {
            console.error("Request error:", error);
            return res.status(500).send({ error: "Request failed" });
        }
 
        const x2js = new X2JS();
        const jsonResponse = x2js.xml2js(body);
        res.send(jsonResponse);
    });
});

app.post("/custsalesorder", (req, res) => {
    const { username } = req.body;

const soapBody = `

<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZFM_CUST_SALE_ORD_SWA>
         <!-- Input: Customer ID -->
         <IV_CUST_NO>${username}</IV_CUST_NO>
      </urn:ZFM_CUST_SALE_ORD_SWA>
   </soapenv:Body>
</soapenv:Envelope>

    `;

    const options = {
    method: 'POST',
    url: 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zservice_sale_ord_swa?sap-client=100',
    headers: {
        'Content-Type': 'text/xml;charset=UTF-8',
        'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
        'Cookie': 'sap-usercontext=sap-client=100'
    },
    body: soapBody,
    timeout: 10000 // Wait 10 seconds instead of default ~2s
};


    request(options, (error, response, body) => {
        if (error) {
            console.error("Request error:", error);
            return res.status(500).send({ error: "Request failed" });
        }

        const x2js = new X2JS();
        const jsonResponse = x2js.xml2js(body);
        res.send(jsonResponse);
    });
});

app.post("/custdelivery", (req, res) => {
    const { username } = req.body;

    if (!username) {
        return res.status(400).json({ error: "Username is required" });
    }

    const soapBody = `
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZFM_CUST_DELIVERY_SWA>
         <IV_CUST_NO>${username}</IV_CUST_NO>
      </urn:ZFM_CUST_DELIVERY_SWA>
   </soapenv:Body>
</soapenv:Envelope>
    `;

    const options = {
    method: 'POST',
    url: 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zservice_delivery_swa?sap-client=100',
    headers: {
        'Content-Type': 'text/xml;charset=UTF-8',
        'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
        'Cookie': 'sap-usercontext=sap-client=100'
    },
    body: soapBody,
    timeout: 10000 // Wait 10 seconds instead of default ~2s
};
    request(options, (error, response, body) => {
        if (error) {
            console.error("Request error:", error);
            return res.status(500).send({ error: "Request failed" });
        }

        const x2js = new X2JS();
        const jsonResponse = x2js.xml2js(body);
        res.send(jsonResponse);
    });
});


app.post("/custinvoice", (req, res) => {
    const { username } = req.body;
    
    console.log("Fetching invoice data for:", username);

const soapBody = `

<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZFM_CUST_INVOICE_FORM_SWA>
         <!-- Input: Customer ID -->
         <IV_KUNNR>${username}</IV_KUNNR>
      </urn:ZFM_CUST_INVOICE_FORM_SWA>
   </soapenv:Body>
</soapenv:Envelope>

    `;

    const options = {
    method: 'POST',
    url: 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zservice_invoice_form_swa?sap-client=100',
    headers: {
        'Content-Type': 'text/xml;charset=UTF-8',
        'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
        'Cookie': 'sap-usercontext=sap-client=100'
    },
    body: soapBody,
    timeout: 10000 // Wait 10 seconds instead of default ~2s
};


    request(options, (error, response, body) => {
        if (error) {
            console.error("Request error:", error);
            return res.status(500).send({ error: "Request failed" });
        }

        console.log("Invoice response status:", response.statusCode);
        console.log("Invoice response body:", body.substring(0, 500) + "...");

        const x2js = new X2JS();
        const jsonResponse = x2js.xml2js(body);
        console.log("Invoice JSON response:", JSON.stringify(jsonResponse, null, 2));
        res.send(jsonResponse);
    });
});


// 


app.post("/custinvoiceform", (req, res) => {
    const { username } = req.body;
    
    console.log("Fetching invoice data for:", username);

const soapBody = `

<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZFM_CUST_INVOICE_SWA>
         <!-- Input: Customer ID -->
         <IV_DOC>${username}</IV_DOC>
      </urn:ZFM_CUST_INVOICE_SWA>
   </soapenv:Body>
</soapenv:Envelope>

    `;

    const options = {
    method: 'POST',
    url: 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zservice_invoice_final_form?sap-client=100',
    headers: {
        'Content-Type': 'text/xml;charset=UTF-8',
        'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
        'Cookie': 'sap-usercontext=sap-client=100'
    },
    body: soapBody,
    timeout: 10000 // Wait 10 seconds instead of default ~2s
};


    request(options, (error, response, body) => {
        if (error) {
            console.error("Request error:", error);
            return res.status(500).send({ error: "Request failed" });
        }

        console.log("Invoice response status:", response.statusCode);
        console.log("Invoice response body:", body.substring(0, 500) + "...");

        const x2js = new X2JS();
        const jsonResponse = x2js.xml2js(body);
        console.log("Invoice JSON response:", JSON.stringify(jsonResponse, null, 2));
        res.send(jsonResponse);
    });
});


app.post("/custpayage", (req, res) => {
    const { username } = req.body;

    console.log("Fetching payment aging data for:", username);

const soapBody = `

<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZFM_CUST_PAY_AGE_SWA>
         <!-- Input: Customer ID -->
         <IV_KUNNR>${username}</IV_KUNNR>
      </urn:ZFM_CUST_PAY_AGE_SWA>
   </soapenv:Body>
</soapenv:Envelope>

    `;

    const options = {
    method: 'POST',
    url: 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zservice_pay_age_swa?sap-client=100',
    headers: {
        'Content-Type': 'text/xml;charset=UTF-8',
        'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
        'Cookie': 'sap-usercontext=sap-client=100'
    },
    body: soapBody,
    timeout: 10000 // Wait 10 seconds instead of default ~2s
};


    request(options, (error, response, body) => {
        if (error) {
            console.error("Request error:", error);
            return res.status(500).send({ error: "Request failed" });
        }

        console.log("Invoice response status:", response.statusCode);
        console.log("Invoice response body:", body.substring(0, 500) + "...");

        const x2js = new X2JS();
        const jsonResponse = x2js.xml2js(body);
        console.log("Invoice JSON response:", JSON.stringify(jsonResponse, null, 2));
        res.send(jsonResponse);
    });
});

app.post("/custcreddebit", (req, res) => {
    const { username } = req.body;
    
    console.log("Fetching credit/debit memo data for:", username);
 
    const soapBody = `
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZFM_CUST_CREDIT_DEBIT_SWA>
         <I_KUNNR>${username}</I_KUNNR>
      </urn:ZFM_CUST_CREDIT_DEBIT_SWA>
   </soapenv:Body>
</soapenv:Envelope>
`;
 
 
    const options = {
        method: 'POST',
        url: 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zservice_credit_debit_swa?sap-client=100',
        headers: {
            'Content-Type': 'text/xml;charset=UTF-8',
            'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
            'Cookie': 'sap-usercontext=sap-client=100'
        },
        body: soapBody
    };
 
    request(options, (error, response, body) => {
        if (error) {
            console.error("Request error:", error);
            return res.status(500).send({ error: "Request failed" });
        }

        console.log("Credit/Debit response status:", response.statusCode);
        console.log("Credit/Debit response body:", body.substring(0, 500) + "...");

        const x2js = new X2JS();
        const jsonResponse = x2js.xml2js(body);
        console.log("Credit/Debit JSON response:", JSON.stringify(jsonResponse, null, 2));
        res.send(jsonResponse);
    });
});

app.post("/custoverallsale", (req, res) => {
    const { username } = req.body;

    if (!username) {
        return res.status(400).json({ error: "Username is required" });
    }

    const soapBody = `
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZFM_CUST_OVERALL_SALE_SWA>
         <IV_CUST_NO>${username}</IV_CUST_NO>
      </urn:ZFM_CUST_OVERALL_SALE_SWA>
   </soapenv:Body>
</soapenv:Envelope>
    `;

    const options = {
    method: 'POST',
    url: 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/zservice_overall_sale_swa?sap-client=100',
    headers: {
        'Content-Type': 'text/xml;charset=UTF-8',
        'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
        'Cookie': 'sap-usercontext=sap-client=100'
    },
    body: soapBody,
    timeout: 10000 // Wait 10 seconds instead of default ~2s
};
    request(options, (error, response, body) => {
        if (error) {
            console.error("Request error:", error);
            return res.status(500).send({ error: "Request failed" });
        }

        const x2js = new X2JS();
        const jsonResponse = x2js.xml2js(body);
        res.send(jsonResponse);
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});


