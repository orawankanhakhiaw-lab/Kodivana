const {askAI}=require('../services/aiService');
async function chatWithAI(req,res){
 try {const message=req.body?.message;if(typeof message!=='string'||!message.trim())return res.status(400).json({message:'กรุณาส่งข้อความ'});
 const reply=await askAI(message,{userId:req.user.id,usageType:'chat',language:null});return res.json({reply});}
 catch(e){console.error('AI Chat:',e);return res.status(e.code==='AI_QUOTA_EXCEEDED'?429:e.code==='AI_TIMEOUT'?504:500).json({message:e.code==='AI_QUOTA_EXCEEDED'?'โควต้า Tokens ไม่เพียงพอ':e.code==='AI_TIMEOUT'?'AI ใช้เวลาเกิน 30 วินาที':'ไม่สามารถเชื่อมต่อ AI ได้ในขณะนี้'});}
}
module.exports={chatWithAI};
