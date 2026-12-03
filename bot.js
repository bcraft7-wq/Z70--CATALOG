import {Client,GatewayIntentBits,Events,REST,Routes} from 'discord.js';
export function startBot(){
 if(!process.env.DISCORD_TOKEN){console.log('Discord bot skipped: DISCORD_TOKEN is not configured.');return;}
 const client=new Client({intents:[GatewayIntentBits.Guilds]});
 client.once(Events.ClientReady,c=>console.log(`Z70 bot ready: ${c.user.tag}`));
 client.on(Events.InteractionCreate,async i=>{if(!i.isChatInputCommand())return;if(i.commandName==='z70')await i.reply({content:process.env.PUBLIC_URL?`افتح Z70: ${process.env.PUBLIC_URL}`:'رابط Z70 غير مضبوط بعد.',ephemeral:true});});
 client.login(process.env.DISCORD_TOKEN).catch(e=>console.error('Discord login failed:',e.message));
}
