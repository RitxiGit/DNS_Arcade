import React, { useState } from 'react';
import { Monitor, Server, ShieldAlert, Terminal, Globe, Network } from 'lucide-react';
import { DiagramMode, WorldTheme } from '../types/game';
import { retroAudio } from '../utils/audio';

interface NetworkDiagramProps {
  mode: DiagramMode;
  theme: WorldTheme;
  terminalLines?: string[];
  failoverSimulated?: boolean;
}

interface NodeInfo {
  id: string;
  label: string;
  ip: string;
  detail: string;
}

const NODE_DETAILS: Record<DiagramMode, NodeInfo[]> = {
  glitch_hosts: [
    {
      id: 'cli',
      label: 'PC-04 (Windows 11)',
      ip: '192.168.1.24',
      detail: 'Archivo local: C:\\Windows\\System32\\drivers\\etc\\hosts (exige Bloc de notas como Administrador).',
    },
    {
      id: 'srv',
      label: 'Web Glitch (IIS)',
      ip: '192.168.1.10',
      detail: 'Sin DNS centralizado, cada cambio de IP obliga a editar el archivo hosts en los 45 PCs.',
    },
  ],
  dns_tree_order: [
    {
      id: 'root',
      label: 'Nodo Raíz (.)',
      ip: 'Árbol invertido',
      detail: 'Nivel superior absoluto del espacio de nombres jerárquico DNS. Debajo cuelgan TLD (.local, .es) y SLD (glitch).',
    },
    {
      id: 'cli',
      label: 'CLI-WIN11 Resolutor',
      ip: '192.168.1.30',
      detail: 'Orden estricto: 1. Archivo HOSTS -> 2. Caché DNS local -> 3. Consulta recursiva UDP/53.',
    },
  ],
  zones_soa_rr: [
    {
      id: 'soa',
      label: 'SRV-PADRE (SOA + NS)',
      ip: '172.30.10.10',
      detail: 'Consola dnsmgmt.msc. Registro SOA guarda servidor principal y Número de Serie de sincronización.',
    },
    {
      id: 'rr',
      label: 'Registros A / CNAME',
      ip: 'pixel.local',
      detail: 'A traduce FQDN a IPv4; CNAME crea un alias (www) hacia otro nombre canónico.',
    },
  ],
  reverse_ptr_mx: [
    {
      id: 'inv',
      label: 'Zona Inversa PTR',
      ip: '10.30.172.in-addr.arpa',
      detail: 'Octetos de red invertidos + .in-addr.arpa. Contiene registros PTR para traducir IP a FQDN.',
    },
    {
      id: 'mx',
      label: 'Correo MX (10 vs 30)',
      ip: 'mail1 / mail2',
      detail: 'En registros MX, el valor numérico más bajo indica mayor prioridad (10 se intenta antes que 30).',
    },
  ],
  iis_host_headers: [
    {
      id: 'iis',
      label: 'IIS (inetmgr.exe)',
      ip: '172.30.10.10:80 TCP',
      detail: 'Default Web Site detenido. intranet.pixel.local y tienda.pixel.local comparten IP:80 por Host Headers.',
    },
    {
      id: 'file',
      label: 'C:\\inetpub\\tienda',
      ip: 'index.html',
      detail: 'Cuidado con Bloc de notas: si las extensiones están ocultas guarda index.html.txt (doble extensión).',
    },
  ],
  cache_cmd: [
    {
      id: 'pos',
      label: 'Caché Positiva / Negativa',
      ip: 'RAM Cliente',
      detail: 'Positiva gobernada por TTL. Negativa almacena errores NXDOMAIN cuando un dominio no existe.',
    },
    {
      id: 'cmd',
      label: 'Diagnóstico cmd.exe',
      ip: 'ipconfig',
      detail: 'ipconfig /displaydns inspecciona la caché; ipconfig /flushdns la vacía al instante.',
    },
  ],
  axfr_failover: [
    {
      id: 'pad',
      label: 'SRV-PADRE (Preferido)',
      ip: '172.30.10.10',
      detail: 'Zona Principal (L/E). Transfiere zona por AXFR (TCP/53) restringida solo a 172.30.10.20.',
    },
    {
      id: 'sec',
      label: 'SRV-SECUNDARIO (Alternativo)',
      ip: '172.30.10.20',
      detail: 'Copia de solo lectura. Si el primario da timeout en nslookup, responde por Failover a CLI-WIN11 (172.30.10.30).',
    },
  ],
  forwarders_ddns: [
    {
      id: 'fwd',
      label: 'Reenviadores',
      ip: '8.8.8.8 / 10.50.0.10',
      detail: 'Global: todo tráfico externo hacia ISP/8.8.8.8. Condicional: solo sucursal.local por VPN sin replicar zona.',
    },
    {
      id: 'ddns',
      label: 'DDNS Seguro',
      ip: 'Active Directory',
      detail: 'Actualizaciones Solo Seguras usan Kerberos para evitar ataques de suplantación DNS Spoofing.',
    },
  ],
};

export const NetworkDiagram: React.FC<NetworkDiagramProps> = ({
  mode,
  theme,
  terminalLines = [],
}) => {
  const nodes = NODE_DETAILS[mode];
  const [selectedNodeId, setSelectedNodeId] = useState<string>(nodes[0]?.id ?? '');

  const activeNode = nodes.find((n) => n.id === selectedNodeId) ?? nodes[0];

  const handleSelectNode = (id: string) => {
    retroAudio.playChipClick();
    setSelectedNodeId(id);
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Interactive SVG Topology Stage */}
      <div
        className="rounded-xl p-4 border-2 transition-colors"
        style={{
          backgroundColor: theme.surfaceHex,
          borderColor: theme.borderHex,
        }}
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Network className="w-5 h-5" style={{ color: theme.primaryAccent }} aria-hidden="true" />
            <h3 className="text-sm font-bold tracking-wide text-slate-100">
              Topología Interactiva · {theme.company}
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-300 tabular-nums">
            {theme.subnet}
          </span>
        </div>

        <div className="w-full overflow-hidden rounded-lg bg-slate-950/75 border border-slate-700/70 p-2">
          <svg
            viewBox="0 0 560 210"
            className="w-full h-auto max-h-[180px]"
            role="img"
            aria-label={`Diagrama interactivo de red para ${theme.title}`}
          >
            <defs>
              <marker
                id="arrow-accent"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill={theme.primaryAccent} />
              </marker>
              <marker
                id="arrow-sec"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill={theme.highlightAccent} />
              </marker>
            </defs>

            {/* Subtle grid lines */}
            <pattern id="netgrid" width="28" height="28" patternUnits="userSpaceOnUse">
              <path
                d="M 28 0 L 0 0 0 28"
                fill="none"
                stroke="rgba(148,163,184,0.08)"
                strokeWidth="1"
              />
            </pattern>
            <rect width="560" height="210" fill="url(#netgrid)" />

            {/* Connection lines depending on mode */}
            {mode === 'axfr_failover' ? (
              <>
                <line
                  x1="150"
                  y1="105"
                  x2="255"
                  y2="58"
                  stroke="#EF4444"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                />
                <text x="178" y="64" fill="#FCA5A5" fontSize="11" fontFamily="JetBrains Mono, monospace">
                  timeout 2s
                </text>
                <line
                  x1="150"
                  y1="115"
                  x2="255"
                  y2="152"
                  stroke={theme.primaryAccent}
                  strokeWidth="3"
                  markerEnd="url(#arrow-accent)"
                />
                <text x="160" y="156" fill={theme.primaryAccent} fontSize="11" fontFamily="JetBrains Mono, monospace">
                  Failover OK
                </text>
                <line
                  x1="365"
                  y1="78"
                  x2="365"
                  y2="124"
                  stroke={theme.highlightAccent}
                  strokeWidth="2.5"
                  markerEnd="url(#arrow-sec)"
                />
                <text x="376" y="106" fill={theme.highlightAccent} fontSize="11" fontFamily="JetBrains Mono, monospace">
                  AXFR TCP/53
                </text>
              </>
            ) : mode === 'forwarders_ddns' ? (
              <>
                <line
                  x1="145"
                  y1="105"
                  x2="235"
                  y2="105"
                  stroke={theme.primaryAccent}
                  strokeWidth="2.5"
                  markerEnd="url(#arrow-accent)"
                />
                <text x="155" y="92" fill={theme.primaryAccent} fontSize="10.5" fontFamily="JetBrains Mono, monospace">
                  Recursiva
                </text>
                <line
                  x1="345"
                  y1="88"
                  x2="425"
                  y2="52"
                  stroke={theme.highlightAccent}
                  strokeWidth="2.5"
                  markerEnd="url(#arrow-sec)"
                />
                <text x="355" y="55" fill={theme.highlightAccent} fontSize="10" fontFamily="JetBrains Mono, monospace">
                  VPN sucursal.local
                </text>
                <line
                  x1="345"
                  y1="122"
                  x2="425"
                  y2="155"
                  stroke="#94A3B8"
                  strokeWidth="2"
                  strokeDasharray="5 3"
                  markerEnd="url(#arrow-accent)"
                />
                <text x="360" y="160" fill="#CBD5E1" fontSize="10" fontFamily="JetBrains Mono, monospace">
                  Global 8.8.8.8
                </text>
              </>
            ) : (
              <>
                <line
                  x1="175"
                  y1="105"
                  x2="375"
                  y2="105"
                  stroke={theme.primaryAccent}
                  strokeWidth="3"
                  markerEnd="url(#arrow-accent)"
                />
                <rect
                  x="212"
                  y="74"
                  width="136"
                  height="24"
                  rx="6"
                  fill="#0F172A"
                  stroke={theme.borderHex}
                  strokeWidth="1.5"
                />
                <text
                  x="280"
                  y="90"
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {mode === 'iis_host_headers'
                    ? 'HTTP :80 Host Header'
                    : mode === 'glitch_hosts'
                    ? 'Archivo HOSTS Local'
                    : 'Consulta UDP/53'}
                </text>
              </>
            )}

            {/* Left Node: Client */}
            <g
              onClick={() => handleSelectNode(nodes[0].id)}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && handleSelectNode(nodes[0].id)}
            >
              <rect
                x="25"
                y="62"
                width="145"
                height="86"
                rx="10"
                fill={activeNode.id === nodes[0].id ? '#1E293B' : '#0F172A'}
                stroke={activeNode.id === nodes[0].id ? theme.highlightAccent : theme.borderHex}
                strokeWidth={activeNode.id === nodes[0].id ? '3' : '2'}
              />
              <text
                x="97"
                y="92"
                textAnchor="middle"
                fill="#F8FAFC"
                fontSize="12.5"
                fontWeight="700"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                {mode === 'glitch_hosts' ? 'PC-04 Win11' : 'CLI-WIN11'}
              </text>
              <text
                x="97"
                y="112"
                textAnchor="middle"
                fill={theme.primaryAccent}
                fontSize="11.5"
                fontFamily="JetBrains Mono, monospace"
              >
                {mode === 'glitch_hosts' ? '192.168.1.24' : '172.30.10.30'}
              </text>
              <text
                x="97"
                y="132"
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="10"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                Clic para inspeccionar
              </text>
            </g>

            {/* Right Nodes depending on mode */}
            {mode === 'axfr_failover' ? (
              <>
                <g
                  onClick={() => handleSelectNode('pad')}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && handleSelectNode('pad')}
                >
                  <rect
                    x="265"
                    y="18"
                    width="225"
                    height="62"
                    rx="10"
                    fill={activeNode.id === 'pad' ? '#1E293B' : '#0F172A'}
                    stroke={activeNode.id === 'pad' ? theme.highlightAccent : '#EF4444'}
                    strokeWidth="2.5"
                  />
                  <text x="377" y="43" textAnchor="middle" fill="#FCA5A5" fontSize="12" fontWeight="700">
                    SRV-PADRE (Preferido)
                  </text>
                  <text
                    x="377"
                    y="63"
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    172.30.10.10 · Zona Principal
                  </text>
                </g>

                <g
                  onClick={() => handleSelectNode('sec')}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && handleSelectNode('sec')}
                >
                  <rect
                    x="265"
                    y="128"
                    width="225"
                    height="62"
                    rx="10"
                    fill={activeNode.id === 'sec' ? '#1E293B' : '#0F172A'}
                    stroke={activeNode.id === 'sec' ? theme.highlightAccent : theme.primaryAccent}
                    strokeWidth="2.5"
                  />
                  <text x="377" y="153" textAnchor="middle" fill={theme.primaryAccent} fontSize="12" fontWeight="700">
                    SRV-SECUNDARIO (Alternativo)
                  </text>
                  <text
                    x="377"
                    y="173"
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    172.30.10.20 · Solo Lectura
                  </text>
                </g>
              </>
            ) : mode === 'forwarders_ddns' ? (
              <>
                <g
                  onClick={() => handleSelectNode(nodes[1].id)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && handleSelectNode(nodes[1].id)}
                >
                  <rect
                    x="235"
                    y="68"
                    width="110"
                    height="74"
                    rx="10"
                    fill="#0F172A"
                    stroke={theme.primaryAccent}
                    strokeWidth="2.5"
                  />
                  <text x="290" y="98" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="700">
                    SRV-PADRE
                  </text>
                  <text
                    x="290"
                    y="118"
                    textAnchor="middle"
                    fill={theme.primaryAccent}
                    fontSize="10.5"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    172.30.10.10
                  </text>
                </g>

                <rect x="428" y="20" width="115" height="58" rx="8" fill="#0F172A" stroke={theme.highlightAccent} strokeWidth="2" />
                <text x="485" y="45" textAnchor="middle" fill={theme.highlightAccent} fontSize="11" fontWeight="700">
                  sucursal.local
                </text>
                <text x="485" y="63" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontFamily="JetBrains Mono, monospace">
                  10.50.0.10 (VPN)
                </text>

                <rect x="428" y="130" width="115" height="58" rx="8" fill="#0F172A" stroke="#94A3B8" strokeWidth="2" />
                <text x="485" y="155" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="700">
                  ISP / Internet
                </text>
                <text x="485" y="173" textAnchor="middle" fill="#CBD5E1" fontSize="10" fontFamily="JetBrains Mono, monospace">
                  8.8.8.8
                </text>
              </>
            ) : (
              <g
                onClick={() => handleSelectNode(nodes[1].id)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && handleSelectNode(nodes[1].id)}
              >
                <rect
                  x="380"
                  y="56"
                  width="155"
                  height="98"
                  rx="10"
                  fill={activeNode.id === nodes[1].id ? '#1E293B' : '#0F172A'}
                  stroke={activeNode.id === nodes[1].id ? theme.highlightAccent : theme.secondaryAccent}
                  strokeWidth={activeNode.id === nodes[1].id ? '3' : '2'}
                />
                <text
                  x="457"
                  y="88"
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize="12.5"
                  fontWeight="700"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {nodes[1].label.slice(0, 19)}
                </text>
                <text
                  x="457"
                  y="110"
                  textAnchor="middle"
                  fill={theme.highlightAccent}
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {nodes[1].ip.slice(0, 22)}
                </text>
                <text
                  x="457"
                  y="134"
                  textAnchor="middle"
                  fill="#94A3B8"
                  fontSize="10"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  Clic para inspeccionar
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* Node Selector Buttons + Active Technical Inspector */}
        <div className="mt-3 flex flex-wrap gap-2">
          {nodes.map((node) => {
            const isSelected = activeNode.id === node.id;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => handleSelectNode(node.id)}
                className="min-h-[48px] px-3 py-2 rounded-lg text-xs font-semibold border-2 flex items-center gap-2 transition-colors whitespace-nowrap"
                style={{
                  backgroundColor: isSelected ? theme.primaryAccent : '#0F172A',
                  color: isSelected ? '#090D16' : '#F8FAFC',
                  borderColor: isSelected ? theme.primaryAccent : '#475569',
                }}
              >
                {node.id.includes('cli') ? (
                  <Monitor className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : node.id.includes('fwd') ? (
                  <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : node.id.includes('ddns') ? (
                  <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Server className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{node.label}</span>
              </button>
            );
          })}
        </div>

        {activeNode && (
          <div className="mt-3 rounded-lg bg-slate-950/90 border border-slate-700 p-3 text-sm text-slate-200">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="font-bold text-slate-100">{activeNode.label}</span>
              <span className="font-mono text-xs text-slate-300">{activeNode.ip}</span>
            </div>
            <p className="text-slate-300 leading-relaxed">{activeNode.detail}</p>
          </div>
        )}
      </div>

      {/* Simulated cmd.exe / Console Output Panel */}
      <div
        className="rounded-xl p-4 border-2 flex-1"
        style={{
          backgroundColor: '#020617',
          borderColor: '#334155',
        }}
      >
        <div className="flex items-center gap-2 mb-2 pb-2 border-b border-slate-800">
          <Terminal className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          <span className="text-xs font-mono font-semibold text-slate-200">
            C:\Windows\System32\cmd.exe — Consola de Diagnóstico
          </span>
        </div>
        <div className="font-mono text-xs sm:text-sm space-y-1.5 text-slate-200 leading-relaxed">
          {terminalLines.length > 0 ? (
            terminalLines.map((line, i) => {
              const isError =
                line.includes('ERROR') ||
                line.includes('ALERTA') ||
                line.includes('timed out') ||
                line.includes('Non-existent') ||
                line.includes('antigua');
              const isSuccess = line.includes('[✓]') || line.includes('Address:   172.30.10.');
              return (
                <div
                  key={i}
                  className={
                    isError
                      ? 'text-amber-300'
                      : isSuccess
                      ? 'text-emerald-300'
                      : 'text-slate-200'
                  }
                >
                  {line}
                </div>
              );
            })
          ) : (
            <div className="text-slate-400">Esperando actividad de red...</div>
          )}
        </div>
      </div>
    </div>
  );
};
