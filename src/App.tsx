import { useEffect, useRef, useState } from 'react';
import {
  analisarRosto,
  carregarModelos,
  limparPessoas,
  listarPessoas,
  salvarPessoa,
  type AnaliseRosto,
  type PessoaCadastrada,
} from './faceService';

const ESTILOS_APP = `
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    background: #0f172a;
    color: #f8fafc;
    min-height: 100vh;
    padding: 28px 16px;
  }
  .rf-wrap {
    max-width: 780px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }
  .rf-card {
    background: #1e293b;
    border: 1px solid #334155;
    border-radius: 16px;
    padding: 20px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.35);
  }
  .rf-title {
    margin: 0 0 10px;
    font-size: 1.7rem;
    font-weight: 700;
    color: #ffffff;
  }
  .rf-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
    font-size: 0.92rem;
    color: #cbd5e1;
  }
  .rf-pill {
    padding: 5px 12px;
    border-radius: 999px;
    font-weight: 600;
    font-size: 0.82rem;
  }
  .rf-pill-loading { background: #422006; color: #fde047; border: 1px solid #a16207; }
  .rf-pill-ok { background: #052e16; color: #4ade80; border: 1px solid #16a34a; }
  .rf-pill-error { background: #450a0a; color: #fca5a5; border: 1px solid #dc2626; }
  .rf-btns {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 16px;
  }
  .rf-btn, .rf-upload {
    appearance: none;
    border: 1px solid #475569;
    background: #334155;
    color: #f8fafc;
    padding: 10px 15px;
    border-radius: 10px;
    font-size: 0.92rem;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    transition: 0.15s ease;
  }
  .rf-btn:hover:not(:disabled), .rf-upload:hover {
    background: #475569;
    border-color: #64748b;
  }
  .rf-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  .rf-btn-primary {
    background: #3b82f6;
    border-color: #3b82f6;
    color: #ffffff;
  }
  .rf-btn-primary:hover:not(:disabled) {
    background: #2563eb;
    border-color: #2563eb;
  }
  .rf-btn-danger {
    background: #450a0a;
    border-color: #991b1b;
    color: #fecaca;
  }
  .rf-btn-danger:hover:not(:disabled) {
    background: #7f1d1d;
  }
  .rf-media {
    position: relative;
    background: #0f172a;
    border: 2px dashed #334155;
    border-radius: 14px;
    min-height: 240px;
    padding: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }
  .rf-stage {
    position: relative;
    display: inline-block;
    max-width: 100%;
  }
  .rf-stage video, .rf-stage img {
    display: block;
    max-width: 100%;
    max-height: 380px;
    border-radius: 10px;
  }
  .rf-box {
    position: absolute;
    border: 3px solid #22c55e;
    border-radius: 8px;
    pointer-events: none;
    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.5);
  }
  .rf-box-unknown {
    border-color: #f59e0b;
  }
  .rf-box-label {
    position: absolute;
    top: -28px;
    left: -2px;
    background: #16a34a;
    color: #ffffff;
    font-size: 0.82rem;
    font-weight: 700;
    padding: 3px 8px;
    border-radius: 6px;
    white-space: nowrap;
  }
  .rf-box-unknown .rf-box-label {
    background: #d97706;
  }
  .rf-empty {
    color: #94a3b8;
    margin: 0;
    font-size: 0.95rem;
  }
  .rf-msg {
    padding: 14px 16px;
    border-radius: 12px;
    border: 1px solid #475569;
    background: #1e293b;
  }
  .rf-msg-success { background: #052e16; border-color: #16a34a; color: #bbf7d0; }
  .rf-msg-warning { background: #422006; border-color: #ca8a04; color: #fef08a; }
  .rf-msg-error { background: #450a0a; border-color: #dc2626; color: #fecaca; }
  .rf-msg p { margin: 0; font-weight: 600; }
  .rf-msg-actions { margin-top: 10px; display: flex; gap: 8px; flex-wrap: wrap; }
  .rf-card h2 {
    margin: 0 0 12px;
    font-size: 1.15rem;
    color: #f1f5f9;
  }
  .rf-label {
    display: block;
    font-weight: 600;
    margin-bottom: 12px;
    color: #e2e8f0;
  }
  .rf-input {
    display: block;
    width: 100%;
    max-width: 360px;
    margin-top: 6px;
    padding: 10px 12px;
    border-radius: 10px;
    border: 1px solid #475569;
    background: #0f172a;
    color: #ffffff;
    font-size: 0.95rem;
  }
  .rf-input:focus {
    outline: 2px solid #3b82f6;
    border-color: #3b82f6;
  }
  .rf-tags {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .rf-tags li {
    background: #172554;
    color: #93c5fd;
    border: 1px solid #1d4ed8;
    padding: 6px 14px;
    border-radius: 999px;
    font-weight: 600;
    font-size: 0.9rem;
  }
`;

type TipoMsg = 'info' | 'success' | 'warning' | 'error';

export function App() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [statusModelo, setStatusModelo] = useState<'loading' | 'ok' | 'error'>('loading');
  const [textoModelo, setTextoModelo] = useState('Carregando modelos...');
  const [ocupado, setOcupado] = useState(false);

  const [cameraAtiva, setCameraAtiva] = useState(false);
  const [imagemUrl, setImagemUrl] = useState<string | null>(null);
  const [analise, setAnalise] = useState<AnaliseRosto | null>(null);
  const [mediaSize, setMediaSize] = useState<{ natW: number; natH: number; renW: number; renH: number } | null>(null);

  const [mensagem, setMensagem] = useState('');
  const [tipoMsg, setTipoMsg] = useState<TipoMsg>('info');
  const [naoReconhecido, setNaoReconhecido] = useState(false);

  const [formCadastro, setFormCadastro] = useState(false);
  const [nome, setNome] = useState('');
  const [pessoas, setPessoas] = useState<PessoaCadastrada[]>(() => listarPessoas());

  useEffect(() => {
    carregarModelos()
      .then(() => {
        setStatusModelo('ok');
        setTextoModelo('Modelos prontos');
      })
      .catch((err) => {
        console.error('Erro ao carregar modelos:', err);
        setStatusModelo('error');
        setTextoModelo('Erro ao carregar modelos');
      });

    return () => {
      pararCamera();
    };
  }, []);

  function avisar(texto: string, tipo: TipoMsg = 'info') {
    setMensagem(texto);
    setTipoMsg(tipo);
  }

  function novaConsulta() {
    pararCamera();
    setImagemUrl(null);
    setAnalise(null);
    setMediaSize(null);
    setNaoReconhecido(false);
    setFormCadastro(false);
    setNome('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    avisar('Nova consulta pronta. Ligue a câmera ou envie uma foto.', 'info');
  }

  async function ligarCamera() {
    avisar('', 'info');
    setNaoReconhecido(false);
    setImagemUrl(null);
    setAnalise(null);
    setMediaSize(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraAtiva(true);
      }
    } catch {
      avisar('Não foi possível acessar a câmera. Verifique a permissão do navegador.', 'error');
    }
  }

  function pararCamera() {
    const stream = videoRef.current?.srcObject as MediaStream | null;
    stream?.getTracks().forEach((t) => t.stop());
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraAtiva(false);
  }

  function atualizarDimensoes(el: HTMLVideoElement | HTMLImageElement) {
    const natW = el instanceof HTMLVideoElement ? el.videoWidth : el.naturalWidth;
    const natH = el instanceof HTMLVideoElement ? el.videoHeight : el.naturalHeight;
    const renW = el.clientWidth;
    const renH = el.clientHeight;
    if (natW > 0 && natH > 0 && renW > 0 && renH > 0) {
      setMediaSize({ natW, natH, renW, renH });
    }
  }

  function aoEscolherImagem(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;
    pararCamera();
    avisar('', 'info');
    setNaoReconhecido(false);
    setAnalise(null);
    setMediaSize(null);
    setImagemUrl(URL.createObjectURL(arquivo));
  }

  async function rodarAnalise(): Promise<AnaliseRosto | null> {
    const elemento = cameraAtiva ? videoRef.current : imgRef.current;
    if (!elemento) {
      avisar('Ligue a câmera ou envie uma imagem primeiro.', 'warning');
      return null;
    }

    setOcupado(true);
    try {
      atualizarDimensoes(elemento);
      const res = await analisarRosto(elemento);
      atualizarDimensoes(elemento);
      setAnalise(res);

      if (!res.detectado) {
        avisar('Nenhum rosto detectado. Use uma foto de frente e com boa luz.', 'warning');
        return null;
      }

      return res;
    } catch (err) {
      console.error('Erro ao analisar rosto:', err);
      avisar('Erro ao analisar o rosto. Abra o console (F12) para ver detalhes.', 'error');
      return null;
    } finally {
      setOcupado(false);
    }
  }

  async function reconhecer() {
    setNaoReconhecido(false);
    avisar('Analisando rosto...', 'info');

    const res = await rodarAnalise();
    if (!res || !res.detectado) return;

    if (res.reconhecido && res.nome) {
      avisar(`Rosto reconhecido: ${res.nome} (${res.similaridade}%)`, 'success');
      setFormCadastro(false);
    } else {
      const infoSim = res.similaridade > 0 ? ` Maior similaridade: ${res.similaridade}%.` : '';
      avisar(`Rosto não reconhecido na base.${infoSim}`, 'warning');
      setNaoReconhecido(true);
    }
  }

  async function abrirCadastroDireto() {
    setFormCadastro(true);
    setNome('');
    setNaoReconhecido(false);
    if (!analise?.descriptor && (cameraAtiva || imagemUrl)) {
      await rodarAnalise();
    }
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    const nomeLimpo = nome.trim();
    if (!nomeLimpo) {
      avisar('Digite o nome antes de salvar.', 'warning');
      return;
    }

    const res = analise?.descriptor ? analise : await rodarAnalise();
    if (!res?.descriptor) {
      avisar('Envie uma imagem ou ligue a câmera com um rosto visível antes de salvar.', 'warning');
      return;
    }

    try {
      salvarPessoa(nomeLimpo, res.descriptor);
      const atualizada = listarPessoas();
      setPessoas(atualizada);
      setFormCadastro(false);
      setNaoReconhecido(false);
      setNome('');
      avisar(`Cadastro salvo com sucesso: ${nomeLimpo}!`, 'success');
    } catch (err) {
      console.error('Erro ao salvar no localStorage:', err);
      avisar('Não foi possível salvar no navegador.', 'error');
    }
  }

  function limparTudo() {
    limparPessoas();
    setPessoas([]);
    setAnalise(null);
    avisar('Base local limpa.', 'info');
  }

  const temMidia = cameraAtiva || Boolean(imagemUrl);

  const boxEstilo =
    analise?.box && mediaSize
      ? {
          left: `${(analise.box.x / mediaSize.natW) * mediaSize.renW}px`,
          top: `${(analise.box.y / mediaSize.natH) * mediaSize.renH}px`,
          width: `${(analise.box.width / mediaSize.natW) * mediaSize.renW}px`,
          height: `${(analise.box.height / mediaSize.natH) * mediaSize.renH}px`,
        }
      : undefined;

  const textoQuadradinho = analise?.detectado
    ? analise.reconhecido && analise.nome
      ? `${analise.similaridade}% ${analise.nome}`
      : `${analise.similaridade}% Desconhecido`
    : '';

  return (
    <>
      <style>{ESTILOS_APP}</style>
      <main className="rf-wrap">
        <header className="rf-card">
          <h1 className="rf-title">Reconhecimento Facial</h1>
          <div className="rf-meta">
            <span className={`rf-pill rf-pill-${statusModelo}`}>{textoModelo}</span>
            <span>
              <strong>Cadastrados:</strong> {pessoas.length}
            </span>
          </div>
        </header>

        <section className="rf-card">
          <div className="rf-btns">
            {!cameraAtiva ? (
              <button type="button" className="rf-btn" onClick={ligarCamera} disabled={ocupado}>
                Ligar câmera
              </button>
            ) : (
              <button type="button" className="rf-btn" onClick={pararCamera} disabled={ocupado}>
                Desligar câmera
              </button>
            )}

            <button
              type="button"
              className="rf-btn rf-btn-primary"
              onClick={reconhecer}
              disabled={ocupado || !temMidia}
            >
              {ocupado ? 'Processando...' : 'Reconhecer rosto'}
            </button>

            <button
              type="button"
              className="rf-btn"
              onClick={abrirCadastroDireto}
              disabled={ocupado}
            >
              Novo cadastro
            </button>

            <button
              type="button"
              className="rf-btn"
              onClick={novaConsulta}
              disabled={ocupado}
            >
              Nova consulta
            </button>

            {pessoas.length > 0 && (
              <button
                type="button"
                className="rf-btn rf-btn-danger"
                onClick={limparTudo}
                disabled={ocupado}
              >
                Limpar base
              </button>
            )}
          </div>

          <div className="rf-media">
            {!temMidia && (
              <p className="rf-empty">Ligue a câmera, use "Nova consulta" ou abra "Novo cadastro" para enviar uma foto.</p>
            )}
            <div className="rf-stage" style={{ display: temMidia ? 'inline-block' : 'none' }}>
              <video
                ref={videoRef}
                onLoadedMetadata={() => videoRef.current && atualizarDimensoes(videoRef.current)}
                style={{ display: cameraAtiva ? 'block' : 'none' }}
                muted
                playsInline
              />
              {imagemUrl && (
                <img
                  ref={imgRef}
                  src={imagemUrl}
                  alt="Rosto selecionado"
                  onLoad={() => imgRef.current && atualizarDimensoes(imgRef.current)}
                />
              )}
              {analise?.detectado && boxEstilo && (
                <div
                  className={`rf-box ${analise.reconhecido ? '' : 'rf-box-unknown'}`}
                  style={boxEstilo}
                >
                  <span className="rf-box-label">{textoQuadradinho}</span>
                </div>
              )}
            </div>
          </div>
        </section>

        {mensagem && (
          <section className={`rf-msg rf-msg-${tipoMsg}`}>
            <p>{mensagem}</p>
            {naoReconhecido && !formCadastro && (
              <div className="rf-msg-actions">
                <button type="button" className="rf-btn rf-btn-primary" onClick={abrirCadastroDireto}>
                  Fazer novo cadastro
                </button>
              </div>
            )}
          </section>
        )}

        {formCadastro && (
          <section className="rf-card">
            <h2>Cadastrar pessoa</h2>
            <form onSubmit={salvar}>
              <div className="rf-btns">
                <label className="rf-upload">
                  Enviar imagem para cadastro
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={aoEscolherImagem}
                    hidden
                  />
                </label>
                {!cameraAtiva && (
                  <button type="button" className="rf-btn" onClick={ligarCamera} disabled={ocupado}>
                    Usar câmera
                  </button>
                )}
              </div>

              <label className="rf-label">
                Nome:
                <input
                  type="text"
                  className="rf-input"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Digite apenas o nome (ex.: QS)"
                  autoFocus
                />
              </label>
              <div className="rf-btns" style={{ marginBottom: 0 }}>
                <button type="submit" className="rf-btn rf-btn-primary" disabled={ocupado}>
                  Salvar cadastro
                </button>
                <button
                  type="button"
                  className="rf-btn"
                  onClick={() => setFormCadastro(false)}
                  disabled={ocupado}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="rf-card">
          <h2>Pessoas cadastradas (neste navegador)</h2>
          {pessoas.length === 0 ? (
            <p className="rf-empty">Nenhuma pessoa cadastrada ainda.</p>
          ) : (
            <ul className="rf-tags">
              {pessoas.map((p) => (
                <li key={p.id}>{p.nome}</li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}

export default App;
