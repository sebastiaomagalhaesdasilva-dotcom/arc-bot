const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits, ChannelType, SlashCommandBuilder, REST, Routes } = require('discord.js');
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] });

let estoque = {
  "Bobcat 22x Rifle": 10,
  "Tempest 22x SMG": 22,
  "Renegade 22x Rifle": 20,
  "lLToro Amplified 22x Shotgun": 10,
  "Bettina  Amplified 22x Rifle": 10
  "Dolabra 22x Shotgun": 10
  "Canto Amplified 22x SMG": 10
  "Bandage 100x": 50
};

client.once('ready', () => {
  console.log(`✅ Bot Online como ${client.user.tag}`);
  const commands = [
    new SlashCommandBuilder().setName('painel-loja').setDescription('Posta o painel oficial da loja'),
    new SlashCommandBuilder().setName('painel-items').setDescription('Posta o painel de itens-precos'),
  ].map(c=>c.toJSON());
  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
  rest.put(Routes.applicationCommands(client.user.id), { body: commands });
  console.log('Comandos registrados!');
});

client.on('interactionCreate', async interaction => {
  try {
    // PAINEL LOJA - IGUAL SUA FOTO ANTIGA
    if (interaction.isChatInputCommand() && interaction.commandName === 'painel-loja') {
      await interaction.deferReply({ ephemeral: true });
      const embed = new EmbedBuilder()
        .setTitle('🛒 ARC RAIDERS - OFFICIAL STORE')
        .setDescription('**REAL STOCK - IMMEDIATE DELIVERY**\n\n🔫 Bobcat 22x Rifle - $15.00\n🔫 Tempest 22x SMG - $15.00\n🔫 Renegade 22x Rifle - $15.00\n🩹 Bandage 100x - $4.00\n\n**select and pay via PayPal**\n\npayment to: exp_hush@hotmail.com')
        .setColor(0x2B2D31)
        .setImage('https://picfiles.alphacoders.com/490/thumb-1920-490458.png');

      const menu = new StringSelectMenuBuilder()
        .setCustomId('select_item_loja')
        .setPlaceholder('🛒 Select the items')
        .addOptions(
          { label: 'Bobcat 22x Rifle - $15', value: 'Bobcat 22x Rifle', emoji: '🔫' },
          { label: 'Tempest 22x SMG - $15', value: 'Tempest 22x SMG', emoji: '🔫' },
          { label: 'Renegade 22x Rifle - $15', value: 'Renegade 22x Rifle', emoji: '🔫' },
          { label: 'Bandage 100x - $4', value: 'Bandage 100x', emoji: '🩹' },
        );

      const row1 = new ActionRowBuilder().addComponents(menu);
      const row2 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('ver_estoque').setLabel('📦 Ver Itens Disponíveis').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('abrir_ticket_geral').setLabel('💬 Abrir Ticket').setStyle(ButtonStyle.Success)
      );
      await interaction.channel.send({ embeds: [embed], components: [row1, row2] });
      await interaction.editReply({ content: '✅ Painel-loja postado!' });
    }

    // PAINEL ITEMS - O QUE TAVA DANDO ERRO
    if (interaction.isChatInputCommand() && interaction.commandName === 'painel-items') {
      await interaction.deferReply({ ephemeral: true });
      const embed = new EmbedBuilder()
        .setTitle('🔥 ARC RAIDERS STORE - OFICIAL')
        .setDescription('**Bem-vindo à melhor loja!**\nEscolha seu item abaixo e abra um ticket para falar com o vendedor.')
        .setColor(0x00FF88);

      const menu = new StringSelectMenuBuilder()
        .setCustomId('select_item_precos')
        .setPlaceholder('📦 Escolha o item que quer comprar')
        .addOptions(
          { label: 'Bobcat 22x Rifle', value: 'Bobcat 22x Rifle', description: '$0,85unit ou R$3 - 10 em estoque', emoji: '🔫' },
          { label: 'Tempest 22x SMG', value: 'Tempest 22x SMG', description: '$0,85unit ou R$3 - 20 em estoque', emoji: '🔫' },
          { label: 'Renegade 22x Rifle', value: 'Renegade 22x Rifle', description: '$0,85unit ou R$1,50 - 20 em estoque', emoji: '🔫' },
          { label: 'Bandage 100x', value: 'Bandage 100x', description: '$0,70 - 50 em estoque', emoji: '🩹' },
          { label: 'Corner  10x Rifle', value: 'Corner 10x' , description: '$0,85unit ou R$3 - 10 em estoque', emoji: '🔫' },
        );

      const row1 = new ActionRowBuilder().addComponents(menu);
      const row2 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('comprar_vendedor').setLabel('🛒 Comprar - Falar com Vendedor').setStyle(ButtonStyle.Success)
      );

      await interaction.channel.send({ embeds: [embed], components: [row1, row2] });
      await interaction.editReply({ content: '✅ Painel-items postado!' });
    }

    // SELECIONAR ITEM (AMBOS OS MENUS)
    if (interaction.isStringSelectMenu() && (interaction.customId === 'select_item_loja' || interaction.customId === 'select_item_precos')) {
      await interaction.deferReply({ ephemeral: true });
      const item = interaction.values[0];
      const channel = await interaction.guild.channels.create({
        name: `ticket-${interaction.user.username}-${item.split(' ')[0].toLowerCase()}`,
        type: ChannelType.GuildText,
        permissionOverwrites: [
          { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
          { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
        ]
      });
      await interaction.editReply({ content: `✅ Ticket criado: ${channel}` });
      await channel.send(`<@${interaction.user.id}> Você selecionou **${item}**\n💰 Pague via PayPal: **exp_hush@hotmail.com**\nUm vendedor já vem te atender! Fale o que quer comprar.`);
    }

    // BOTÕES
    if (interaction.isButton()) {
      if (interaction.customId === 'ver_estoque') {
        let desc = Object.entries(estoque).map(([i, q]) => `${q>0?'🟢':'🔴'} **${i}**: ${q>0?q+' disponíveis':'ESGOTADO'}`).join('\n');
        await interaction.reply({ embeds: [new EmbedBuilder().setTitle('📦 Itens Disponíveis').setDescription(desc).setColor(0x5865F2)], ephemeral: true });
      }
      if (interaction.customId === 'abrir_ticket_geral' || interaction.customId === 'comprar_vendedor') {
        await interaction.deferReply({ ephemeral: true });
        const channel = await interaction.guild.channels.create({
          name: `ticket-${interaction.user.username}`,
          type: ChannelType.GuildText,
          permissionOverwrites: [
            { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
            { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
          ]
        });
        await interaction.editReply({ content: `✅ Ticket criado: ${channel} - Agora pode falar com o vendedor!` });
        await channel.send(`<@${interaction.user.id}> Ticket aberto! O que você quer comprar?`);
      }
    }
  } catch (e) {
    console.error(e);
    if(!interaction.replied) await interaction.reply({ content: '❌ Erro: Verifique se o bot tem permissão de Gerenciar Canais!', ephemeral: true }).catch(()=>{});
  }
});

client.login(process.env.DISCORD_TOKEN);
