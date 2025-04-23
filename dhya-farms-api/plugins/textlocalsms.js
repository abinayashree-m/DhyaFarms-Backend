import httprequest from "request-promise";

class TextLocalSms{
    constructor() {
    }
    async callApi(METHOD,URL,BODY){
        var options = {
            method: METHOD,
            uri: URL,
            headers:{
                 'Content-Type': 'application/json',
                 'Cache-Control': 'no-cache'
            },
            json:true
        };
        
        let response= await httprequest(options).then((result)=>{
            console.log(`SMS API: ${URL} RESULT =`,result);
            return result; 
        }).catch(function (err) {
            console.log(`SMS API: ${URL} ERROR =`,err.message);
            return err;
        });
        return response;
    }

    async sendSMS(toNumbers,rawMessage){
        let url = process.env.TEXTLOCAL_HOST||'https://api.textlocal.in/send/';
        let sender = encodeURIComponent('TXTLCL');
        let encoded_message = encodeURIComponent(rawMessage);
        let body={
            apikey:process.env.TEXT_LOCAL_API_KEY,
            numbers:toNumbers.join(','),
            sender:sender,
            message:encoded_message,
            'test': process.env.DEBUG || false,
        };
        let result = await this.callApi('POST',url,body);
        return result;
    }
}



export default TextLocalSms;