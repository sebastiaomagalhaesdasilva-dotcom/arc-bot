const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits, ChannelType, SlashCommandBuilder, REST, Routes } = require('discord.js');
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] });

// ESTOQUE - edita aqui
let estoque = {
  "Bobcat 22x Rifle": 20,
  "Tempest 22x SMG": 22,
  "Renegade 22x Rifle": 25,
  "Bandage 100x": 100
};

client.once('ready', () => {
  console.log(`✅ Bot Online como ${client.user.tag}`);
  const commands = [
    new SlashCommandBuilder().setName('painel-loja').setDescription('Posta o painel oficial da loja'),
    new SlashCommandBuilder().setName('estoque').setDescription('Posta estoque ao vivo'),
  ].map(c=>c.toJSON());
  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
  rest.put(Routes.applicationCommands(client.user.id), { body: commands });
});

client.on('interactionCreate', async interaction => {
  // COMANDO PAINEL-LOJA - IGUAL DA SUA FOTO + NOVO
  if (interaction.isChatInputCommand() && interaction.commandName === 'painel-loja') {
    const embed = new EmbedBuilder()
      .setTitle('🛒 ARC RAIDERS - OFFICIAL STORE')
      .setDescription('**REAL STOCK - IMMEDIATE DELIVERY**\n\n🔫 Bobcat 22x Rifle - $15.00\n🔫 Tempest 22x SMG - $15.00\n🔫 Renegade 22x Rifle - $15.00\n🩹 Bandage 100x - $4.00\n\n**select and pay via PayPal**\n\npayment to: exp_hush@hotmail.com')
      .setColor(0x2B2D31)
      .setImage('https://picfiles.alphacoders.com/490/thumb-1920-490458.png')
    const menu = new StringSelectMenuBuilder()
      .setCustomId('select_item')
      .setPlaceholder('🛒 Select the items')
      .addOptions(
        { label: 'Bobcat 22x Rifle - $15', value: 'Bobcat 22x Rifle', emoji: '🔫' },
        { label: 'Tempest 22x SMG - $15', value: 'Tempest 22x SMG', emoji: '🔫' },
        { label: 'Renegade 22x Rifle - $15', value: 'Renegade 22x Rifle', emoji: '🔫' },
        { label: 'Bandage 100x - $4', value: 'Bandage 100x', emoji: '🩹' },
      );

    const row1 = new ActionRowBuilder().addComponents(menu);
    const row2 = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('ver_estoque').setLabel('📦 Ver Itens Disponíveis').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('abrir_ticket_geral').setLabel('🎫 Abrir Ticket').setStyle(ButtonStyle.Success)
    );

    await interaction.reply({ content: 'Painel postado!', ephemeral: true });
    await interaction.channel.send({ embeds: [embed], components: [row1, row2] });
  }

  if (interaction.isChatInputCommand() && interaction.commandName === 'estoque') {
     let desc = Object.entries(estoque).map(([item, qtd]) => `${qtd > 0 ? '🟢' : '🔴'} **${item}**: ${qtd > 0 ? qtd + ' em estoque' : 'ESGOTADO'}`).join('\n');
     const embed = new EmbedBuilder().setTitle('📦 ESTOQUE AO VIVO').setDescription(desc).setColor(0x00FF00).setTimestamp();
     await interaction.channel.send({ embeds: [embed] });
     await interaction.reply({ content: 'Estoque postado!', ephemeral: true });
  }

  // QUANDO SELECIONA ITEM NO MENU -> CRIA TICKET
  if (interaction.isStringSelectMenu() && interaction.customId === 'select_item') {
    const item = interaction.values[0];
    const qtd = estoque[item] || 0;
    if(qtd <= 0) return interaction.reply({ content: `❌ ${item} está ESGOTADO!`, ephemeral: true });
    
    const channel = await interaction.guild.channels.create({
      name: `ticket-${interaction.user.username}`,
      type: ChannelType.GuildText,
      permissionOverwrites: [
        { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
        { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
      ]
    });
    await interaction.reply({ content: `✅ Ticket criado: ${channel} - Você selecionou **${item}**`, ephemeral: true });
    await channel.send({ content: `<@${interaction.user.id}> Você selecionou **${item}** (${qtd} disponíveis).\nPague via PayPal: **exp_hush@hotmail.com**\nUm vendedor já vem te atender!` });
  }

  // BOTÕES
  if (interaction.isButton()) {
    if (interaction.customId === 'ver_estoque') {
      let desc = Object.entries(estoque).map(([item, qtd]) => `${qtd > 0 ? '🟢' : '🔴'} **${item}**: ${qtd > 0 ? qtd : 'ESGOTADO'}`).join('\n');
      await interaction.reply({ embeds: [new EmbedBuilder().setTitle('📦 Itens Disponíveis Agora').setDescription(desc).setColor(0x5865F2)], ephemeral: true });
    }
    if (interaction.customId === 'abrir_ticket_geral') {
      const channel = await interaction.guild.channels.create({
        name: `ticket-${interaction.user.username}`,
        type: ChannelType.GuildText,
        permissionOverwrites: [
          { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
          { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
        ]
      });
      await interaction.reply({ content: `✅ Ticket criado: ${channel}`, ephemeral: true });
      await channel.send(`<@${interaction.user.id}> Olá! O que você quer comprar?`);
    }
  }
});

client.login(process.env.DISCORD_TOKEN);
