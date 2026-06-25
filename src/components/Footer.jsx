import { Facebook, Heart, Instagram, Music2, Phone } from 'lucide-react';

function Footer({ settings }) {
  const socialLinks = [
    { label: 'Instagram', href: settings.instagramUrl, icon: Instagram },
    { label: 'Facebook', href: settings.facebookUrl, icon: Facebook },
    { label: 'TikTok', href: settings.tiktokUrl, icon: Music2 },
    { label: 'WhatsApp', href: settings.whatsappUrl, icon: Phone },
  ].filter((link) => link.href);

  return (
    <footer className="footer">
      <img className="footer-logo" src={settings.footerLogoUrl || settings.logoUrl} alt="ColorindoVoce Kids" />
      <span>
        <Heart size={16} />
        ColorindoVoce Kids
      </span>
      <p>{settings.footerText}</p>
      {socialLinks.length > 0 && (
        <div className="footer-socials" aria-label="Redes sociais">
          {socialLinks.map(({ label, href, icon: Icon }) => (
            <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}>
              <Icon size={18} />
            </a>
          ))}
        </div>
      )}
    </footer>
  );
}

export default Footer;
