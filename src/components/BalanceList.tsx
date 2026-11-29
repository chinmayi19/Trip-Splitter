import { describeBalance } from '../logic/balances';
import { formatINR } from '../logic/money';
import type { Balance } from '../types';

export default function BalanceList({ balances }: { balances: Balance[] }) {
  return (
    <section aria-labelledby="balances-heading">
      <h2 id="balances-heading">Balances</h2>
      <ul className="balances">
        {balances.map((balance) => {
          const status = balance.amount > 0 ? 'positive' : balance.amount < 0 ? 'negative' : 'zero';
          return (
            <li key={balance.memberId} className={`balance ${status}`}>
              <strong>{balance.name}</strong> {describeBalance(balance.amount, formatINR)}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
