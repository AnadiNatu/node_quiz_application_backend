const { text } = require('express');
const nodemailer = require('nodemailer');

class EmailService {
    constructor(){
        this.transporter = nodemailer.createTransport({
            host : process.env.EMAIL_HOST,
            port : process.env.EMAIL_PORT,
            secure : false,
            auth : {
                user : process.env.EMAIL_USERNAME,
                pass : process.env.EMAIL_PASSWORD
            },
            tls : {
                rejectUnauthorized : false
            }          
        });
    }

    async sendEmail(to , subject , body) {
        try{
            const mailOptions = {
                from : process.env.EMAIL_USERNAME,
                to : to,
                subject : subject,
                text : body
            };

            const result = await this.transporter.sendMail(mailOptions);
            console.log(`Email sent successfully to : ${to}`);
            return result;
        
        }catch(error){
            console.error('Error sending email:' , error.message);
            throw error;
        }
    }
}

module.exports = new EmailService();

