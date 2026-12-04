const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits, ChannelType, SlashCommandBuilder, REST, Routes, AttachmentBuilder } = require('discord.js');
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] });

let estoque = {
  "Amplified Weapons": 20,
  "Canto 10x SMG": 10,
  "Dolabra 10x Shotgun": 2,
  "Bobcat 22x Rifle": 12,
  "Tempest 22x SMG": 8,
  "Renegade 22x Rifle": 5,
  "Bandage 100x": 50
};

client.once('ready', () => {
  console.log(`✅ Bot Online como ${client.user.tag}`);
  const commands = [
    new SlashCommandBuilder().setName('painel-loja').setDescription('Posta painel oficial da loja'),
    new SlashCommandBuilder().setName('painel-items').setDescription('Posta painel de itens-precos'),
    new SlashCommandBuilder().setName('painel-molas').setDescription('Posta painel troca por molas'),
  ].map(c=>c.toJSON());
  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
  rest.put(Routes.applicationCommands(client.user.id), { body: commands });
  console.log('3 comandos registrados!');
});

client.on('interactionCreate', async interaction => {
  try {
    // 1 - PAINEL LOJA - IGUAL FOTO ANTIGA
    if (interaction.isChatInputCommand() && interaction.commandName === 'painel-loja') {
      await interaction.deferReply({ ephemeral: true });
      const embed = new EmbedBuilder()
        .setTitle('🛒 ARC RAIDERS - OFFICIAL STORE')
        .setDescription('**REAL STOCK - IMMEDIATE DELIVERY**\n\n🔫AMPLIFIED WEAPONS – VARIOUS MODELS\n🔫 Canto 22x SMG - $15.00\n🔫 Dolabra 22x Shotgun - $18.00\n🔫 Bobcat 22x Rifle - $15.00\n🔫 Tempest 22x SMG - $15.00\n🔫 Renegade 22x Rifle - $15.00\n🩹 Bandage 100x - $4.00\n\n**select and pay via PayPal**\n\npayment to: exp_hush@hotmail.com')
        .setColor(0x2B2D31)
        .setImage('https://picfiles.alphacoders.com/490/thumb-1920-490458.png');
      const menu = new StringSelectMenuBuilder().setCustomId('select_loja').setPlaceholder('🛒 Select the items').addOptions(
        { label: 'Amplified Weapons Various Moldes 22x - $20', value: 'Amplified Weapons Various Moldes 22x Weapons', emoji: '🔫' },
        { label: 'Canto 22x SMG - $15', value: 'Canto 22x SMG', emoji: '🔫' },
        { label: 'Dolabra 22x Shotgun - $18', value: 'Dolabra 22x Shotgun', emoji: '🔫' },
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
      await interaction.editReply({ content: '✅ painel-loja postado!' });
    }

    // 2 - PAINEL ITEMS - O QUE TAVA DANDO ERRO
    if (interaction.isChatInputCommand() && interaction.commandName === 'painel-items') {
      await interaction.deferReply({ ephemeral: true });
      const embed = new EmbedBuilder()
        .setTitle('🔥 ARC RAIDERS STORE - OFICIAL')
        .setDescription('**Bem-vindo à melhor loja!**\nEscolha seu item abaixo e abra um ticket para falar com o vendedor.')
        .setColor(0x00FF88);
      const menu = new StringSelectMenuBuilder().setCustomId('select_items').setPlaceholder('📦 Escolha o item que quer comprar').addOptions(
        { label: 'Amplified Weapons Various Moldes 22x ', value: 'Amplified Weapons Various Moldes 22x ', description: '$20pc or $4.50unit - 20 em estoque', emoji: '🔫' },
        { label: 'Canto 22x SMG', value: 'Canto 22x SMG', description: '$15pc or $3unit - 12 em estoque', emoji: '🔫' },
        { label: 'Dolabra 22x Shotgun', value: 'Dolabra 22x Shotgun', description: '$18pc or $4unit - 12 em estoque', emoji: '🔫' },
        { label: 'Bobcat 22x Rifle', value: 'Bobcat 22x Rifle', description: '$15pc or $3unit - 22 em estoque', emoji: '🔫' },
        { label: 'Tempest 22x SMG', value: 'Tempest 22x SMG', description: '$15pc or $3unit - 20 em estoque', emoji: '🔫' },
        { label: 'Renegade 22x Rifle', value: 'Renegade 22x Rifle', description: '$15pc or $3unit - 20 em estoque', emoji: '🔫' },
        { label: 'Bandage 100x', value: 'Bandage 100x', description: '$4 - 50 em estoque', emoji: '🩹' },
      );
      const row1 = new ActionRowBuilder().addComponents(menu);
      const row2 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('comprar_vendedor').setLabel('🛒 Comprar - Falar com Vendedor').setStyle(ButtonStyle.Success)
      );
      await interaction.channel.send({ embeds: [embed], components: [row1, row2] });
      await interaction.editReply({ content: '✅ painel-items postado! Agora tem o menu + botão de vendedor!' });
    }

    // 3 - PAINEL MOLAS - NOVO COM SUAS BPS
    if (interaction.isChatInputCommand() && interaction.commandName === 'painel-molas') {
      await interaction.deferReply({ ephemeral: true });
      const embed1 = new EmbedBuilder()
        .setTitle('🔧 TROCA POR MOLAS - 53 BPs DISPONÍVEIS')
        .setDescription('@everyone \n\n📦 **CADA BP = 200 MOLAS**\n📦 **EACH BP = 200 SPRINGS**\n\n✅ BP Armas , Equipamentos, Mods, Materiais\n✅ +50 BPs no estoque REAL (fotos abaixo)\n\n👉 Traga suas molas e escolha seu BP!')
        .setColor(0xA855F7)
        .setImage('https://picfiles.alphacoders.com/490/thumb-1920-490458.png');

      const embed2 = new EmbedBuilder()
        .setTitle('📋 LISTA COMPLETA - 53 BPs')
        .setDescription('**🔫 ARMAS (14)**\nBobcat, Tempest, Renegade, Anvil, Venator,...\n\n**🔧 GEAR (12)**\nShield, Revive, Adrenaline, Smoke, Bandage, Tool Kit...\n\n**📦 MATERIAIS (15)**\nGun Parts, Mechanical, Chemical, Battery, Fuel Cell...\n\n**💊 MODS (12)**\nSuppressor, Mag, Scope, Stock, Grip...\n\n**TOTAL = 53 BPs**')
        .setColor(0x2B2D31);

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('abrir_ticket_molas').setLabel('🔧 Trocar por Molas - 200 cada').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId('ver_bps').setLabel('📋 Ver Lista').setStyle(ButtonStyle.Secondary)
      );

      await interaction.channel.send({ embeds: [embed1] });
      await interaction.channel.send({ embeds: [embed2] });
      await interaction.channel.send({ content: '📸 ****\nDepois clique no botão abaixo:', components: [row] });
      await interaction.editReply({ content: '✅ painel-molas postado! Agora envia suas 3 fotos no canal.' });
    }

    // SELECIONAR ITEM - CRIA TICKET
    if (interaction.isStringSelectMenu()) {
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
      await channel.send(`<@${interaction.user.id}> Você selecionou **${item}**\n💰 PayPal: **exp_hush@hotmail.com**\nOu se for troca: **200 molas** por BP\nVendedor já vem te atender!`);
    }

    if (interaction.isButton()) {
      if (interaction.customId === 'ver_estoque' || interaction.customId === 'ver_bps') {
        let desc = Object.entries(estoque).map(([i,q])=>`${q>0?'🟢':'🔴'} **${i}**: ${q}`).join('\n');
        await interaction.reply({ embeds: [new EmbedBuilder().setTitle('📦 Itens Disponíveis').setDescription(desc + '\n\n**MOLAS: 53 BPs = 200 molas cada**').setColor(0x5865F2)], ephemeral: true });
      }
      if (interaction.customId === 'abrir_ticket_geral' || interaction.customId === 'comprar_vendedor' || interaction.customId === 'abrir_ticket_molas') {
        await interaction.deferReply({ ephemeral: true });
        const isMolas = interaction.customId === 'abrir_ticket_molas';
        const channel = await interaction.guild.channels.create({
          name: `${isMolas?'molas':'ticket'}-${interaction.user.username}`,
          type: ChannelType.GuildText,
          permissionOverwrites: [
            { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
            { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
          ]
        });
        await interaction.editReply({ content: `✅ Ticket criado: ${channel}` });
        await channel.send(isMolas ? `<@${interaction.user.id}> 🔧 Troca por molas! Cada BP = 200 MOLAS ou dependendo da BP o valor será alterado - Tenho 53 BPs, qual quer?` : `<@${interaction.user.id}> Olá! O que quer comprar?`);
      }
    }
  } catch (e) { console.error(e); }
});

client.login(process.env.DISCORD_TOKEN);
