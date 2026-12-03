$xamlContent = @"
<Window x:Class="XenoUI.MainWindow"
        xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        xmlns:d="http://schemas.microsoft.com/expression/blend/2008"
        xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"
        xmlns:local="clr-namespace:XenoUI"
        xmlns:wv2="clr-namespace:Microsoft.Web.WebView2.Wpf;assembly=Microsoft.Web.WebView2.Wpf"
        mc:Ignorable="d"
        ResizeMode="NoResize" Title="Xeno" Height="480" Width="820" 
        WindowStyle="None" AllowsTransparency="True" Background="Transparent"
        WindowStartupLocation="CenterScreen"
        MouseLeftButtonDown="Window_MouseLeftButtonDown">

    <Window.Resources>
        <!-- Glassmorphic & Modern Palette -->
        <SolidColorBrush x:Key="GlassBg" Color="#161922" Opacity="0.95"/>
        <SolidColorBrush x:Key="GlassBorder" Color="#2A3040"/>
        <SolidColorBrush x:Key="GlassHeader" Color="#1B202C" Opacity="0.9"/>
        <SolidColorBrush x:Key="GlassBar" Color="#141822"/>
        <SolidColorBrush x:Key="AccentCyan" Color="#00E5FF"/>
        <SolidColorBrush x:Key="AccentPurple" Color="#A855F7"/>
        <SolidColorBrush x:Key="TextPrimary" Color="#F1F5F9"/>
        <SolidColorBrush x:Key="TextMuted" Color="#64748B"/>

        <!-- Modern Fluent Glass Button Style -->
        <Style x:Key="FluentGlassBtn" TargetType="Button">
            <Setter Property="Foreground" Value="{StaticResource TextPrimary}"/>
            <Setter Property="Background" Value="#1E2330"/>
            <Setter Property="BorderBrush" Value="#2D3748"/>
            <Setter Property="BorderThickness" Value="1"/>
            <Setter Property="Cursor" Value="Hand"/>
            <Setter Property="Template">
                <Setter.Value>
                    <ControlTemplate TargetType="Button">
                        <Border x:Name="btnBorder" 
                                Background="{TemplateBinding Background}" 
                                BorderBrush="{TemplateBinding BorderBrush}" 
                                BorderThickness="{TemplateBinding BorderThickness}" 
                                CornerRadius="8" 
                                SnapsToDevicePixels="True">
                            <ContentPresenter HorizontalAlignment="Center" VerticalAlignment="Center"/>
                        </Border>
                        <ControlTemplate.Triggers>
                            <Trigger Property="IsMouseOver" Value="True">
                                <Setter TargetName="btnBorder" Property="Background" Value="#283042"/>
                                <Setter TargetName="btnBorder" Property="BorderBrush" Value="#00E5FF"/>
                            </Trigger>
                            <Trigger Property="IsPressed" Value="True">
                                <Setter TargetName="btnBorder" Property="Background" Value="#181D28"/>
                                <Setter TargetName="btnBorder" Property="BorderBrush" Value="#00B4D8"/>
                            </Trigger>
                        </ControlTemplate.Triggers>
                    </ControlTemplate>
                </Setter.Value>
            </Setter>
        </Style>

        <!-- Window Control Button Style -->
        <Style x:Key="WindowCtrlBtn" TargetType="Button">
            <Setter Property="Background" Value="Transparent"/>
            <Setter Property="BorderThickness" Value="0"/>
            <Setter Property="Cursor" Value="Hand"/>
            <Setter Property="Width" Value="32"/>
            <Setter Property="Height" Value="32"/>
            <Setter Property="Template">
                <Setter.Value>
                    <ControlTemplate TargetType="Button">
                        <Border x:Name="ctrlBorder" Background="{TemplateBinding Background}" CornerRadius="6">
                            <ContentPresenter HorizontalAlignment="Center" VerticalAlignment="Center"/>
                        </Border>
                        <ControlTemplate.Triggers>
                            <Trigger Property="IsMouseOver" Value="True">
                                <Setter TargetName="ctrlBorder" Property="Background" Value="#334155"/>
                            </Trigger>
                            <Trigger Property="IsPressed" Value="True">
                                <Setter TargetName="ctrlBorder" Property="Background" Value="#1E293B"/>
                            </Trigger>
                        </ControlTemplate.Triggers>
                    </ControlTemplate>
                </Setter.Value>
            </Setter>
        </Style>

        <!-- Special Close Button Style -->
        <Style x:Key="CloseCtrlBtn" TargetType="Button" BasedOn="{StaticResource WindowCtrlBtn}">
            <ControlTemplate.Triggers>
                <Trigger Property="IsMouseOver" Value="True">
                    <Setter Property="Background" Value="#EF4444"/>
                </Trigger>
            </ControlTemplate.Triggers>
        </Style>
    </Window.Resources>

    <!-- Outer Glass Container with DropShadow & Border -->
    <Border Background="{StaticResource GlassBg}" BorderBrush="{StaticResource GlassBorder}" BorderThickness="1.2" CornerRadius="16">
        <Border.Effect>
            <DropShadowEffect BlurRadius="30" Color="#000000" Opacity="0.65" ShadowDepth="6" Direction="270"/>
        </Border.Effect>
        <Grid>
            <Grid.RowDefinitions>
                <RowDefinition Height="46"/> <!-- Clean Top Bar -->
                <RowDefinition Height="*"/>   <!-- Editor Area -->
                <RowDefinition Height="64"/>  <!-- Modern Bottom Control Dock -->
            </Grid.RowDefinitions>

            <!-- Top Header / TitleBar -->
            <Border Grid.Row="0" Background="{StaticResource GlassHeader}" CornerRadius="15,15,0,0" BorderBrush="{StaticResource GlassBorder}" BorderThickness="0,0,0,1">
                <Grid Margin="16,0,12,0">
                    <StackPanel Orientation="Horizontal" VerticalAlignment="Center">
                        <Image Source="/Resources/Images/icon.ico" Width="20" Height="20" Margin="0,0,10,0"/>
                        <TextBlock Text="XENO" Foreground="#FFFFFF" FontWeight="ExtraBold" FontSize="15" VerticalAlignment="Center" FontFamily="Segoe UI Variable Display, Segoe UI"/>
                        <Border Background="#1E293B" CornerRadius="5" Padding="6,2" Margin="10,0,0,0" VerticalAlignment="Center">
                            <TextBlock Text="PRO EXECUTOR" Foreground="{StaticResource AccentCyan}" FontSize="10" FontWeight="SemiBold"/>
                        </Border>
                    </StackPanel>

                    <!-- Status Tag -->
                    <StackPanel Orientation="Horizontal" HorizontalAlignment="Center" VerticalAlignment="Center">
                        <Ellipse Width="8" Height="8" Fill="#10B981" Margin="0,0,6,0">
                            <Ellipse.Effect>
                                <DropShadowEffect BlurRadius="8" Color="#10B981" Opacity="0.8" ShadowDepth="0"/>
                            </Ellipse.Effect>
                        </Ellipse>
                        <TextBlock Text="Ready / Attached" Foreground="{StaticResource TextMuted}" FontSize="12" VerticalAlignment="Center"/>
                    </StackPanel>

                    <!-- Top Window Controls -->
                    <StackPanel Orientation="Horizontal" HorizontalAlignment="Right" VerticalAlignment="Center">
                        <Button Style="{StaticResource WindowCtrlBtn}" x:Name="buttonMinimize" Click="buttonMinimize_Click" Margin="0,0,4,0">
                            <Image Source="/Resources/Images/minimize.png" Width="14" Height="14" Opacity="0.8"/>
                        </Button>
                        <Button Style="{StaticResource WindowCtrlBtn}" x:Name="buttonMaximize" Click="buttonMaximize_Click" Margin="0,0,4,0">
                            <Image x:Name="maximizeImage" Source="/Resources/Images/maximize.png" Width="14" Height="14" Opacity="0.8"/>
                        </Button>
                        <Button Style="{StaticResource CloseCtrlBtn}" x:Name="buttonClose" Click="buttonClose_Click">
                            <Image Source="/Resources/Images/close.png" Width="14" Height="14" Opacity="0.85"/>
                        </Button>
                    </StackPanel>
                </Grid>
            </Border>

            <!-- Main Editor Area with Subtle Glow Outline -->
            <Grid Grid.Row="1" Margin="14,12,14,4">
                <Border CornerRadius="10" Background="#0C0E14" BorderBrush="#202636" BorderThickness="1" ClipToBounds="True">
                    <wv2:WebView2 x:Name="script_editor" HorizontalAlignment="Stretch" VerticalAlignment="Stretch"/>
                </Border>
            </Grid>

            <!-- Bottom Action Dock with Glass Effect -->
            <Border Grid.Row="2" Background="{StaticResource GlassBar}" CornerRadius="0,0,15,15" BorderBrush="{StaticResource GlassBorder}" BorderThickness="0,1,0,0">
                <Grid Margin="16,0">
                    <!-- Left Tools : Open, Save, Clear -->
                    <StackPanel Orientation="Horizontal" HorizontalAlignment="Left" VerticalAlignment="Center">
                        <Button Style="{StaticResource FluentGlassBtn}" x:Name="buttonOpenFile" Width="95" Height="36" Margin="0,0,8,0" Click="buttonOpenFile_Click">
                            <StackPanel Orientation="Horizontal" VerticalAlignment="Center">
                                <Image Source="/Resources/Images/open.png" Width="16" Height="16" Margin="0,0,6,0"/>
                                <TextBlock Text="Open" FontSize="12" FontWeight="SemiBold" VerticalAlignment="Center"/>
                            </StackPanel>
                        </Button>
                        <Button Style="{StaticResource FluentGlassBtn}" x:Name="buttonSaveFile" Width="95" Height="36" Margin="0,0,8,0" Click="buttonSaveFile_Click">
                            <StackPanel Orientation="Horizontal" VerticalAlignment="Center">
                                <Image Source="/Resources/Images/save.png" Width="16" Height="16" Margin="0,0,6,0"/>
                                <TextBlock Text="Save" FontSize="12" FontWeight="SemiBold" VerticalAlignment="Center"/>
                            </StackPanel>
                        </Button>
                        <Button Style="{StaticResource FluentGlassBtn}" x:Name="buttonClear" Width="95" Height="36" Click="buttonClear_Click">
                            <StackPanel Orientation="Horizontal" VerticalAlignment="Center">
                                <Image Source="/Resources/Images/clear.png" Width="16" Height="16" Margin="0,0,6,0"/>
                                <TextBlock Text="Clear" FontSize="12" FontWeight="SemiBold" VerticalAlignment="Center"/>
                            </StackPanel>
                        </Button>
                    </StackPanel>

                    <!-- Right Tools : Multi-instance & Execute Primary CTA -->
                    <StackPanel Orientation="Horizontal" HorizontalAlignment="Right" VerticalAlignment="Center">
                        <Button Style="{StaticResource FluentGlassBtn}" x:Name="buttonShowScripts" Width="100" Height="36" Margin="0,0,8,0" Click="buttonShowScripts_Click" Visibility="Hidden">
                            <StackPanel Orientation="Horizontal" VerticalAlignment="Center">
                                <Image Source="/Resources/Images/scripts.png" Width="16" Height="16" Margin="0,0,6,0"/>
                                <TextBlock Text="Scripts" FontSize="12" FontWeight="SemiBold" VerticalAlignment="Center"/>
                            </StackPanel>
                        </Button>
                        
                        <Button Style="{StaticResource FluentGlassBtn}" x:Name="buttonShowMultinstance" Width="105" Height="36" Margin="0,0,10,0" Click="buttonShowMultinstance_Click">
                            <StackPanel Orientation="Horizontal" VerticalAlignment="Center">
                                <Image Source="/Resources/Images/multiple.png" Width="16" Height="16" Margin="0,0,6,0"/>
                                <TextBlock Text="Clients" FontSize="12" FontWeight="SemiBold" VerticalAlignment="Center"/>
                            </StackPanel>
                        </Button>

                        <!-- Primary Glowing Execute Button -->
                        <Button x:Name="buttonExecute" Width="130" Height="36" Cursor="Hand" Click="buttonExecute_Click">
                            <Button.Style>
                                <Style TargetType="Button">
                                    <Setter Property="Template">
                                        <Setter.Value>
                                            <ControlTemplate TargetType="Button">
                                                <Border x:Name="execBorder" Background="#0284C7" BorderBrush="#38BDF8" BorderThickness="1" CornerRadius="8">
                                                    <Border.Effect>
                                                        <DropShadowEffect BlurRadius="12" Color="#0284C7" Opacity="0.5" ShadowDepth="0"/>
                                                    </Border.Effect>
                                                    <StackPanel Orientation="Horizontal" HorizontalAlignment="Center" VerticalAlignment="Center">
                                                        <Image Source="/Resources/Images/execute.png" Width="16" Height="16" Margin="0,0,6,0"/>
                                                        <TextBlock Text="EXECUTE" Foreground="#FFFFFF" FontWeight="Bold" FontSize="12" VerticalAlignment="Center"/>
                                                    </StackPanel>
                                                </Border>
                                                <ControlTemplate.Triggers>
                                                    <Trigger Property="IsMouseOver" Value="True">
                                                        <Setter TargetName="execBorder" Property="Background" Value="#0EA5E9"/>
                                                        <Setter TargetName="execBorder" Property="BorderBrush" Value="#7DD3FC"/>
                                                    </Trigger>
                                                    <Trigger Property="IsPressed" Value="True">
                                                        <Setter TargetName="execBorder" Property="Background" Value="#0369A1"/>
                                                    </Trigger>
                                                </ControlTemplate.Triggers>
                                            </ControlTemplate>
                                        </Setter.Value>
                                    </Setter>
                                </Style>
                            </Button.Style>
                        </Button>
                    </StackPanel>
                </Grid>
            </Border>
        </Grid>
    </Border>
</Window>
"@

$targetPath = "C:\Users\jawad\Downloads\alr\Open-Source-External-Script-Executor-main\XenoUI\MainWindow.xaml"
$backupPath = "C:\Users\jawad\Downloads\alr\Open-Source-External-Script-Executor-main\XenoUI\MainWindow.xaml.bak"

if (-not (Test-Path $backupPath)) {
    Copy-Item $targetPath $backupPath
}

[System.IO.File]::WriteAllText($targetPath, $xamlContent, [System.Text.Encoding]::UTF8)
Write-Output "SUCCES_MAJ_UI"
