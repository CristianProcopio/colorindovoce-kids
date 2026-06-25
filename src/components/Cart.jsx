import { Minus, Plus, Send, Trash2 } from 'lucide-react';
import { formatCurrency } from '../utils/formatters.js';

const whatsappNumber = '5527999109795';

function Cart({
  items,
  customer,
  onCustomerChange,
  onIncrement,
  onDecrement,
  onRemove,
  total,
}) {
  const fieldIds = {
    name: 'customer-name',
    phone: 'customer-phone',
    notes: 'customer-notes',
  };

  function buildWhatsAppUrl() {
    const productLines = items
      .map(
        (item, index) =>
          `${index + 1}. ${item.name} | Tam: ${item.size} | Qtd: ${item.quantity} | ${formatCurrency(
            item.price * item.quantity,
          )}`,
      )
      .join('\n');

    const message = [
      'Ola, quero fazer um pedido na ColorindoVoce Kids:',
      '',
      `Cliente: ${customer.name || 'Nao informado'}`,
      `Telefone: ${customer.phone || 'Nao informado'}`,
      '',
      'Produtos:',
      productLines,
      '',
      `Total: ${formatCurrency(total)}`,
      '',
      `Observacoes: ${customer.notes || 'Nenhuma'}`,
    ].join('\n');

    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
  }

  const canSend = items.length > 0;

  return (
    <aside className="cart-panel" id="pedido">
      <div className="cart-heading">
        <span>Pedido</span>
        <strong>{formatCurrency(total)}</strong>
      </div>

      <div className="cart-items">
        {items.length === 0 ? (
          <p className="cart-empty">Escolha uma peca no catalogo para comecar o pedido.</p>
        ) : (
          items.map((item) => (
            <div className="cart-item" key={`${item.id}-${item.size}`}>
              <div>
                <strong>{item.name}</strong>
                <span>Tam. {item.size}</span>
                <small>{formatCurrency(item.price)}</small>
              </div>

              <div className="quantity-controls" aria-label={`Quantidade de ${item.name}`}>
                <button type="button" onClick={() => onDecrement(item.id, item.size)} aria-label="Diminuir">
                  <Minus size={15} />
                </button>
                <span>{item.quantity}</span>
                <button type="button" onClick={() => onIncrement(item.id, item.size)} aria-label="Aumentar">
                  <Plus size={15} />
                </button>
                <button type="button" onClick={() => onRemove(item.id, item.size)} aria-label="Remover">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="customer-form">
        <label htmlFor={fieldIds.name}>
          Nome da cliente
          <input
            id={fieldIds.name}
            type="text"
            name="name"
            value={customer.name}
            onChange={onCustomerChange}
            placeholder="Seu nome"
          />
        </label>
        <label htmlFor={fieldIds.phone}>
          Telefone
          <input
            id={fieldIds.phone}
            type="tel"
            name="phone"
            value={customer.phone}
            onChange={onCustomerChange}
            placeholder="(27) 99999-9999"
          />
        </label>
        <label htmlFor={fieldIds.notes}>
          Observacoes
          <textarea
            id={fieldIds.notes}
            name="notes"
            value={customer.notes}
            onChange={onCustomerChange}
            placeholder="Ex.: perguntar disponibilidade, entrega ou troca de tamanho"
            rows="4"
          />
        </label>
      </div>

      <a className={`whatsapp-button ${canSend ? '' : 'disabled'}`} href={canSend ? buildWhatsAppUrl() : '#catalogo'} target="_blank" rel="noreferrer">
        <Send size={18} />
        Enviar pedido pelo WhatsApp
      </a>
    </aside>
  );
}

export default Cart;
