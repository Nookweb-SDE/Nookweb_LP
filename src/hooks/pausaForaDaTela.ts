import { observarVisivel } from "./useVisivel";

export interface ShaderRef { current: { dispose: () => void; setSpeed?: (n?: number) => void } | null }

/**
 * Liga o shader (WebGL) so enquanto o elemento esta perto da tela: cria o contexto ao entrar e
 * faz dispose ao sair, para nunca haver mais que uns poucos contextos vivos. O chunk dos shaders
 * so baixa quando o primeiro botao fica visivel. Devolve a funcao que desliga tudo.
 */
export function controlarShader(
  el: HTMLElement | null,
  ref: ShaderRef,
  uniforms: Record<string, number>,
  velocidade: number,
): () => void {
  if (!el) return () => {};
  let geracao = 0;
  const desligar = () => {
    geracao++;
    /* libera o contexto na hora (o limite do navegador e de uns 8 a 16 contextos vivos) */
    const gl = (el.querySelector("canvas") as HTMLCanvasElement | null)?.getContext("webgl2") ?? (el.querySelector("canvas") as HTMLCanvasElement | null)?.getContext("webgl");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    ref.current?.dispose?.();
    ref.current = null;
  };
  const parar = observarVisivel(el, "150px", async visivel => {
    if (!visivel) return desligar();
    if (ref.current) return;
    const minha = ++geracao;
    try {
      const { liquidMetalFragmentShader, ShaderMount } = await import("@paper-design/shaders");
      if (minha !== geracao || ref.current) return;
      ref.current = new ShaderMount(el, liquidMetalFragmentShader, uniforms, undefined, velocidade);
    } catch (e) {
      console.warn("[Nookweb] Shader indisponivel, usando o fundo estatico:", e);
    }
  });
  return () => {
    parar();
    desligar();
  };
}
