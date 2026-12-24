import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import {
  Suspense,
  Component,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "meshoptimizer/decoder";
import type { Page } from "./profile";

type Props = {
  day: boolean;
  still: boolean;
  hidden: string;
  orbit: number;
  job: number;
  page: Page;
  angle: number;
  exhibit: string;
  ready: (ok: boolean) => void;
  fail: () => void;
};
class Fallback extends Component<{ children: ReactNode; fail: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
const setup = (loader: GLTFLoader) => loader.setMeshoptDecoder(MeshoptDecoder);
const anchors = [
  [-1.8, 1.7, 4.97],
  [2.2, 3, -1],
  [-6, 2.3, 0.4],
  [2.6, 0.7, 8.1],
  [6, 1.35, 0.55],
].map((a) => new T.Vector3(...a));
function Model({ name, angle }: { name: string; angle: number }) {
  const { scene } = useLoader(GLTFLoader, "/models/" + name + ".glb", setup);
  const stage = useMemo(() => {
    const world = new T.Scene(),
      cam = new T.PerspectiveCamera(25, 1, 0.1, 25);
    cam.position.set(2.45, 4.05, 8.38);
    cam.lookAt(0, 1.32, 0);
    // Neutral fill keeps the signs legible as they turn. Moxie's screen
    // already emits light, so use a softer key and less fill on the robot.
    const sign = name === "paypay-logo" || name === "zuru-logo";
    const robot = name === "robot";
    const sun = new T.DirectionalLight(
      sign ? 0xffffff : 0xfff3de,
      sign ? 1.85 : robot ? 1.95 : 3.2,
    );
    sun.position.set(-4, 6, sign ? 6 : 4);
    const fill = sign
      ? new T.HemisphereLight(0xffffff, 0xeff3ff, 2.36)
      : new T.HemisphereLight(0xeefaff, 0xc6d3fc, robot ? 1.35 : 2);
    const object = scene.clone();
    world.add(object, sun, fill);
    // Soft contact shadow on the turntable, fixed in model space.
    const shadow = new T.Mesh(
      new T.PlaneGeometry(2.74, 2.34),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        vertexShader:
          "varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader:
          "varying vec2 v; void main(){float d=length(v-.5); gl_FragColor=vec4(.035,.055,.13,.68*(1.-smoothstep(.05,.5,d)));}",
      }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.385;
    object.add(shadow);
    const rim = new T.DirectionalLight(0xc1ddff, robot || sign ? 1.1 : 2);
    rim.position.set(3, 4, -2);
    world.add(rim);
    return {
      world,
      cam,
      shadow,
      rotate(angle: number) {
        object.rotation.y = angle;
      },
    };
  }, [scene, name]);
  // Share the city renderer. Copy only when the model pose changes.
  const invalidate = useThree((s) => s.invalidate);
  useEffect(
    () => () => {
      stage.shadow.geometry.dispose();
      stage.shadow.material.dispose();
    },
    [stage],
  );
  const previous = useRef<number | null>(null);
  useEffect(() => {
    invalidate();
  }, [invalidate, stage, angle]);
  useFrame(({ gl }) => {
    const display = document.querySelector<HTMLCanvasElement>("#exhibit");
    if (
      !display ||
      (display.dataset.asset === name && previous.current === angle)
    )
      return;
    stage.rotate(angle);
    const size = Math.min(
      display.width,
      gl.domElement.width,
      gl.domElement.height,
    );
    const side = size / gl.getPixelRatio();
    gl.setViewport(0, 0, side, side);
    gl.render(stage.world, stage.cam);
    const ctx = display.getContext("2d")!;
    ctx.clearRect(0, 0, display.width, display.height);
    ctx.drawImage(
      gl.domElement,
      0,
      gl.domElement.height - size,
      size,
      size,
      0,
      0,
      display.width,
      display.height,
    );
    display.dataset.active = "true";
    display.dataset.asset = name;
    previous.current = angle;
  }, 1);
  return null;
}
function City({
  page,
  job,
  day,
  still,
  orbit,
  ready,
  fail,
  angle,
  exhibit,
}: Props) {
  const { scene } = useLoader(GLTFLoader, "/models/city.glb", setup);
  const { gl, invalidate, setDpr } = useThree();
  const state = useRef({
    target: new T.Vector3(0, 2.1, 0),
    sun: day ? 1 : 0,
    t: 0,
    first: true,
    frames: 0,
    total: 0,
    slow: false,
  });
  const lights = useMemo(
    () =>
      Array.from(
        new Set(
          scene.children.flatMap((o) =>
            o instanceof T.Mesh && o.material.emissiveIntensity > 0
              ? [o.material as T.MeshStandardMaterial]
              : [],
          ),
        ),
      ),
    [scene],
  );
  const train = useMemo(
    () =>
      scene.children
        .filter((o) => o.name.startsWith("TRAIN"))
        .map((o) => ({ o, x: o.position.x, z: o.position.z })),
    [scene],
  );
  const water = useMemo(
    () =>
      scene.children
        .filter((o) => o.name.startsWith("WATER") && !o.name.includes("sea"))
        .map((o) => ({ o, x: o.position.x })),
    [scene],
  );
  const petals = useMemo(
    () =>
      new T.Float32BufferAttribute(
        Array.from(
          { length: 360 },
          (_, i) =>
            [
              10 * Math.sin(i * 13),
              4 + 4 * Math.sin(i * 17),
              6 + 4 * Math.sin(i * 3),
            ][i % 3],
        ),
        3,
      ),
    [],
  );
  const sun = useRef<T.DirectionalLight>(null),
    sky = useRef<T.HemisphereLight>(null);
  const flakes = useRef<T.Points>(null);
  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", fail);
    return () => canvas.removeEventListener("webglcontextlost", fail);
  }, [gl, fail]);
  useEffect(() => {
    invalidate();
  }, [angle, page, job, day, still, orbit, exhibit, invalidate]);
  useFrame(({ camera, size, scene: world }, dt) => {
    const s = state.current;
    const cam = camera as T.PerspectiveCamera;
    const blend = still || s.first ? 1 : 1 - Math.exp(-6 * Math.min(dt, 0.1));
    const home = page === "Home";
    const [x, y, z] = {
      Home: [0, 2.1, 0],
      Journey: [4 - job * 2.7, 1.65, 4],
      Work: [1.55, 2.4, 0],
      Lab: [-5, 1.8, 0],
      Life: [-2, 1.65, 1],
      Contact: [5, 1.7, 1],
    }[page];
    s.target.lerp(new T.Vector3(x, y, z), blend);
    const distance = home ? 23 : page === "Journey" ? 15 : 17;
    const target = s.target;
    cam.position.lerp(
      new T.Vector3(
        target.x + Math.sin(orbit) * distance,
        target.y + distance * 0.287,
        target.z + Math.cos(orbit) * distance,
      ),
      blend,
    );
    cam.fov = T.MathUtils.lerp(
      cam.fov,
      Math.max(41, (2 * Math.atan(0.476 / cam.aspect) * 180) / Math.PI),
      blend,
    );
    cam.updateProjectionMatrix();
    cam.lookAt(target);
    cam.updateMatrixWorld();
    s.sun += (Number(day) - s.sun) * blend;
    for (const light of lights)
      light.setValues({
        emissiveIntensity: light.name === "ice" ? 0.3 : 1.3 - s.sun * 1.17,
      });
    sky.current!.intensity = 0.91 + s.sun * 1.45;
    sun.current!.intensity = 0.87 + s.sun * 1.85;
    if (!still) {
      s.t += Math.min(dt, 0.08);
      const offset = page === "Journey" ? x : ((s.t * 1.25 + 13) % 32) - 16;
      for (const { o, x, z } of train) {
        o.position.setX(T.MathUtils.lerp(o.position.x, x + offset, blend));
        o.position.setZ(
          T.MathUtils.lerp(o.position.z, z - offset * 0.18, blend),
        );
      }
      for (const { o, x } of water)
        o.position.setX(x + 0.14 * Math.sin(s.t * 1.7 + x));
      flakes.current!.position.x = Math.sin(s.t * 0.54) * 1.4;
      flakes.current!.position.y = Math.cos(s.t * 0.4) * 0.7;
      if (!s.slow && s.frames++ > 10) {
        s.total += dt;
        if (s.frames === 41 && s.total > 0.9) {
          setDpr(0.8);
          s.slow = true;
        }
      }
    } else if (page === "Journey") {
      for (const item of train)
        item.o.position.set(item.x + x, item.o.position.y, item.z - x * 0.18);
    }
    if (home)
      anchors.forEach((a, i) => {
        const el = document.getElementById("pin" + i);
        if (el) {
          const p = a.clone().project(cam);
          el.style.left =
            Math.max(24, Math.min(91, 50 + p.x * 50)).toFixed(2) + "%";
          el.style.top =
            Math.max(24, Math.min(87, 50 - p.y * 50)).toFixed(2) + "%";
        }
      });
    gl.setViewport(0, 0, size.width, size.height);
    gl.render(world, cam);
    if (s.first) {
      ready(true);
      s.first = false;
    }
  }, 2);
  return (
    <>
      <hemisphereLight ref={sky} args={[0xe0eaff, 0xa58abb, 1]} />
      <directionalLight ref={sun} position={[-6, 10, 5]} color="#ffe2c4" />
      <primitive object={scene} />
      <points ref={flakes}>
        <bufferGeometry>
          <primitive attach="attributes-position" object={petals} />
        </bufferGeometry>
        <pointsMaterial size={0.055} color="#ffcede" />
      </points>
      {exhibit && (
        <Suspense fallback={null}>
          <Model key={exhibit} name={exhibit} angle={angle} />
        </Suspense>
      )}
    </>
  );
}
export default function Scene(props: Props) {
  return (
    <Fallback fail={props.fail}>
      <Canvas
        flat
        gl={{ alpha: true, antialias: true }}
        dpr={[1, matchMedia("(max-width:850px)").matches ? 1.1 : 1.25]}
        frameloop={props.hidden ? "never" : props.still ? "demand" : "always"}
        camera={{ position: [0, 8.7, 23], fov: 41, near: 0.15, far: 100 }}
      >
        <Suspense fallback={null}>
          <City {...props} />
        </Suspense>
      </Canvas>
    </Fallback>
  );
}
