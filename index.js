require('dotenv').config();
const { Client, GatewayIntentBits, SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle, REST, Routes } = require('discord.js');

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

const produtos = {
  bobcat: { label: 'Bobcat 22x Rifle', price: 15.00, emoji: '🔫' },
  tempest: { label: 'Tempest 22x SMG', price: 15.00, emoji: '💨' },
  renegade: { label: 'Renegade 22x Rifle', price: 15.00, emoji: '🎯' },
  bandage: { label: 'Bandage 100x', price: 4.00, emoji: '🩹' },
};

const carrinhos = new Map();

client.once('ready', () => console.log(`✅ BOT ONLINE: ${client.user.tag} - PREÇOS $15 / $4`));

client.on('interactionCreate', async i => {
  if (i.isChatInputCommand() && i.commandName === 'painel-loja') {
    const embed = new EmbedBuilder()
      .setTitle('🛒 ARC RAIDERS - OFFICIAL STORE')
      .setDescription('**REAL STOCK - IMMEDIATE DELIVERY**\n\n🔫 **Bobcat 22x Rifle** - $15.00\n💨 **Tempest 22x SMG** - $15.00\n🎯 **Renegade 22x Rifle** - $15.00\n🩹 **Bandage 100x** - $4.00\n\n**select and pay via PayPal!**')
      .setColor(0x00FF00)
      .setImage('https://cdn.cloudflare.steamstatic.com/steam/apps/1808500/header.jpg')
      .setFooter({ text: `payment to: ${process.env.PAYPAL_EMAIL}` });

    const menu = new StringSelectMenuBuilder()
      .setCustomId('select_itens')
      .setPlaceholder('🛒 Select the items')
      .setMinValues(1).setMaxValues(4)
      .addOptions(Object.entries(produtos).map(([id, p]) => ({ label: p.label, value: id, description: `$${p.price.toFixed(2)}`, emoji: p.emoji })));

    await i.reply({ embeds: [embed], components: [new ActionRowBuilder().addComponents(menu)] });
  }

  if (i.isStringSelectMenu() && i.customId === 'select_itens') {
    carrinhos.set(i.user.id, i.values);
    const total = i.values.reduce((acc, id) => acc + produtos[id].price, 0);
    const lista = i.values.map(id => `${produtos[id].emoji} ${produtos[id].label}`).join('\n');

    const embed = new EmbedBuilder()
      .setTitle('🛒 Seu Carrinho')
      .setDescription(`${lista}\n\n**Total: $${total.toFixed(2)} USD**`)
      .setColor(0x0099FF);

    const btn = new ButtonBuilder().setCustomId('pagar').setLabel(`Pagar $${total.toFixed(2)} com PayPal`).setStyle(ButtonStyle.Success).setEmoji('💳');
    await i.reply({ embeds: [embed], components: [new ActionRowBuilder().addComponents(btn)], ephemeral: true });
  }

  if (i.isButton() && i.customId === 'pagar') {
    const itens = carrinhos.get(i.user.id);
    if (!itens) return i.reply({ content: 'Carrinho vazio!', ephemeral: true });
    const total = itens.reduce((acc, id) => acc + produtos[id].price, 0).toFixed(2);
    
    const paypalLink = `https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=${process.env.PAYPAL_EMAIL}&amount=${total}&currency_code=USD&item_name=ARC_Raiders_${itens.join('_')}`;

    const btnLink = new ButtonBuilder().setLabel(`PAGAR $${total} NO PAYPAL`).setStyle(ButtonStyle.Link).setURL(paypalLink);
    const btnComprovante = new ButtonBuilder().setCustomId('comprovante').setLabel('Já paguei - Enviar comprovante').setStyle(ButtonStyle.Secondary).setEmoji('📸');

    await i.reply({ content: `✅ **Total: $${total}**\n1. Clique abaixo para pagar\n2. Depois clique em "Já paguei"`, components: [new ActionRowBuilder().addComponents(btnLink), new ActionRowBuilder().addComponents(btnComprovante)], ephemeral: true });
  }

  if (i.isButton() && i.customId === 'comprovante') {
    await i.reply({ content: `📸 Mande o print do comprovante aqui no chat e marque <@&ADMIN> para entrega!\n\nSeu pedido: **${carrinhos.get(i.user.id)?.join(', ')}**\nE-mail PayPal: **${process.env.PAYPAL_EMAIL}**`, ephemeral: true });
  }
});

(async () => {
  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
  const commands = [new SlashCommandBuilder().setName('painel-loja').setDescription('Posta painel com PayPal').toJSON()];
  await rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID), { body: commands });
})();

client.login(process.env.DISCORD_TOKEN);