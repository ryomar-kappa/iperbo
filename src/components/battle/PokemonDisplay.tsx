import React, { useState, useEffect } from 'react';
import { Card, Attack } from '../../types/game';
import CardImage from '../card/CardImage';

interface PokemonDisplayProps {
  pokemon: Card;
  energyCards: Card[];
  isActive?: boolean;
  isOwner: boolean;
  canAttack?: boolean;
  onAttackSelect?: (attackId: string) => void;
  onStatusEffectClick?: (effectId: string) => void;
  showDamageAnimation?: number | null;
  className?: string;
}

export const PokemonDisplay: React.FC<PokemonDisplayProps> = ({
  pokemon,
  energyCards,
  isActive = false,
  isOwner,
  canAttack = false,
  onAttackSelect,
  onStatusEffectClick,
  showDamageAnimation,
  className = '',
}) => {
  const [damageAnimating, setDamageAnimating] = useState<number | null>(null);
  const [showAttackSelection, setShowAttackSelection] = useState(false);

  useEffect(() => {
    if (showDamageAnimation !== null) {
      setDamageAnimating(showDamageAnimation);
      const timer = setTimeout(() => {
        setDamageAnimating(null);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [showDamageAnimation]);

  const currentHP = pokemon.currentHP || pokemon.hp || 0;
  const maxHP = pokemon.hp || 0;
  const hpPercentage = maxHP > 0 ? (currentHP / maxHP) * 100 : 0;

  const getHPColor = () => {
    if (hpPercentage > 60) return 'bg-green-500';
    if (hpPercentage > 30) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getEnergyCount = (type: string): number => {
    return energyCards.filter(card => card.energyType === type).length;
  };

  const canUseAttack = (attack: Attack): boolean => {
    if (!attack.energyCost || !canAttack) return false;
    
    const requiredEnergy = attack.energyCost.reduce((acc, type) => {
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(requiredEnergy).every(([type, count]) => 
      getEnergyCount(type) >= count
    );
  };

  const handleAttackClick = (attack: Attack) => {
    if (canUseAttack(attack) && onAttackSelect) {
      onAttackSelect(attack.id || attack.name);
    }
  };

  return (
    <div className={`pokemon-display ${className}`}>
      <div className={`
        relative p-4 rounded-lg border-2 transition-all duration-300
        ${isActive ? 'border-yellow-500 bg-yellow-50' : 'border-gray-300 bg-white'}
        ${damageAnimating !== null ? 'animate-shake' : ''}
      `}>
        {/* ダメージアニメーション */}
        {damageAnimating !== null && (
          <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
            <div className="text-4xl font-bold text-red-600 animate-bounce">
              -{damageAnimating}
            </div>
            <div className="absolute inset-0 bg-red-500 opacity-20 animate-pulse rounded-lg"></div>
          </div>
        )}

        {/* アクティブポケモン表示 */}
        {isActive && (
          <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-yellow-500 text-white text-xs px-2 py-1 rounded-full font-semibold">
            アクティブ
          </div>
        )}

        <div className="flex items-start space-x-4">
          {/* ポケモンカード画像 */}
          <div className="relative">
            <CardImage
              card={pokemon}
              size="large"
              className="w-24 h-32 object-cover rounded shadow-lg"
            />
            
            {/* 状態異常エフェクト */}
            {pokemon.statusEffects && pokemon.statusEffects.length > 0 && (
              <div className="absolute top-0 left-0 flex flex-wrap gap-1">
                {pokemon.statusEffects.map((effect, index) => (
                  <div
                    key={index}
                    className="w-4 h-4 bg-purple-600 rounded-full text-white text-xs flex items-center justify-center cursor-pointer hover:bg-purple-700"
                    onClick={() => onStatusEffectClick?.(effect)}
                    title={`状態異常: ${effect}`}
                  >
                    ⚡
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ポケモン情報 */}
          <div className="flex-1">
            <div className="mb-2">
              <h3 className="font-bold text-lg text-gray-800">{pokemon.name}</h3>
              <div className="text-sm text-gray-600">
                タイプ: {pokemon.pokemonType || 'ノーマル'}
              </div>
            </div>

            {/* HP表示 */}
            <div className="mb-3">
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="font-medium">HP</span>
                <span className="font-bold">
                  {currentHP} / {maxHP}
                </span>
              </div>
              <div className="w-full bg-gray-300 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all duration-500 ${getHPColor()}`}
                  style={{ width: `${hpPercentage}%` }}
                ></div>
              </div>
            </div>

            {/* エネルギー表示 */}
            <div className="mb-3">
              <div className="text-sm font-medium mb-2">
                付与エネルギー ({energyCards.length}枚)
              </div>
              <div className="flex space-x-1">
                {energyCards.slice(0, 8).map((energy, index) => (
                  <div
                    key={index}
                    className={`
                      w-6 h-8 rounded-sm shadow-sm flex items-center justify-center text-white text-xs font-bold
                      ${energy.energyType === 'fire' ? 'bg-red-500' :
                        energy.energyType === 'water' ? 'bg-blue-500' :
                        energy.energyType === 'grass' ? 'bg-green-500' :
                        energy.energyType === 'electric' ? 'bg-yellow-500' :
                        energy.energyType === 'psychic' ? 'bg-purple-500' :
                        energy.energyType === 'fighting' ? 'bg-orange-600' :
                        energy.energyType === 'darkness' ? 'bg-gray-800' :
                        energy.energyType === 'metal' ? 'bg-gray-500' :
                        'bg-gray-400'
                      }
                    `}
                    title={`${energy.name}`}
                  >
                    {energy.energyType?.charAt(0).toUpperCase()}
                  </div>
                ))}
                {energyCards.length > 8 && (
                  <div className="w-6 h-8 bg-gray-300 rounded-sm flex items-center justify-center text-xs text-gray-600">
                    +{energyCards.length - 8}
                  </div>
                )}
              </div>
            </div>

            {/* 攻撃ボタン */}
            {pokemon.attacks && pokemon.attacks.length > 0 && isOwner && canAttack && (
              <div className="space-y-2">
                <button
                  onClick={() => setShowAttackSelection(!showAttackSelection)}
                  className="w-full py-2 px-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors"
                >
                  攻撃を選択 ⚔️
                </button>
                
                {showAttackSelection && (
                  <div className="space-y-1">
                    {pokemon.attacks.map((attack, index) => {
                      const canUse = canUseAttack(attack);
                      return (
                        <button
                          key={index}
                          onClick={() => handleAttackClick(attack)}
                          disabled={!canUse}
                          className={`
                            w-full p-2 text-left rounded border transition-all
                            ${canUse
                              ? 'border-red-300 hover:border-red-500 hover:bg-red-50 cursor-pointer'
                              : 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-60'
                            }
                          `}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-medium text-sm">{attack.name}</div>
                              <div className="text-xs text-gray-600">
                                ダメージ: {attack.damage}
                              </div>
                            </div>
                            <div className="text-xs text-gray-500">
                              {attack.energyCost?.join(' + ') || 'エネルギー不要'}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 攻撃不可の場合の表示 */}
            {pokemon.attacks && pokemon.attacks.length > 0 && (!isOwner || !canAttack) && (
              <div className="text-center text-gray-500 text-sm py-2">
                {!isOwner ? '相手のポケモン' : '攻撃できません'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PokemonDisplay;