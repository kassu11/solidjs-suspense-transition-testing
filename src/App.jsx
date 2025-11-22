import {
  Router,
  Route,
  A,
  useIsRouting,
  useParams,
  Navigate,
  createAsync
} from "@solidjs/router";
import { createMemo, createRenderEffect, createResource, createSignal, Show, startTransition, Suspense } from "solid-js";

const delay = ms => new Promise(res => setTimeout(res, ms));


async function fetchTabData(id) {
  await delay(1000);

  return {
    id,
    name: `Tab ${id}`
  };
}

async function fetchSubTabData(id) {
  await delay(1000);

  return {
    id,
    name: `SubTab ${id.toUpperCase()}`
  };
}

function Tab(props) {
  const [data] = createResource(() => props.id, fetchTabData);
  return (
    <Show when={data()}>
      <h1>{data().name}</h1>
      <p>
        This content is loaded asynchronously which lets suspense block,{" "}
        <code>isRouting</code> changes to <code>true</code> and the global
        loader animates.
      </p>
    </Show>
  );
}

const Tab1 = () => <Tab id="1" />;

const Tab2 = () => <Tab id="2" />;

function Tab3() {
  const [data] = createResource(() => "3", fetchTabData);
  return (
    <Suspense
      fallback={<p>This loading message is from a nested Suspense boundary.</p>}
    >
      <Show when={data()}>
        <h1>{data().name}</h1>

        <p>
          This content is loaded asynchronously but the inner Suspense boundary
          prevents the transition by appearing synchronous to the outer
          Suspense. Therefore <code>isRouting</code> never changes to{" "}
          <code>true</code>.
        </p>
      </Show>
    </Suspense>
  );
}

function Tab4(props) {
  return (
    <>
      <h1>Tab 4</h1>
      <nav class="tab-nav">
        <A href="a">SubTab A</A>
        <A href="b">SubTab B</A>
      </nav>
      <div class="tab-content">
        <Suspense
          fallback={
            <p>This loading message is from a nested Suspense boundary.</p>
          }
        >
          {props.children}
        </Suspense>
      </div>
    </>
  );
}

function Tab9(props) {
  return (
    <>
      <h1>Tab 9</h1>
      <nav class="tab-nav">
        <A href="a">SubTab A</A>
        <A href="b">SubTab B</A>
      </nav>
      <div class="tab-content">
        {props.children}
      </div>
    </>
  );
}

function SubTab() {
  const params = useParams();
  const [data] = createResource(() => params.id, fetchSubTabData);
  return (
    <Show when={data()}>
      <h2>{data().name}</h2>
      <p>This content is loaded asynchronously</p>
    </Show>
  );
}

function SubTab2() {
  const params = useParams();
  const [data] = createResource(() => params.id, fetchSubTabData);
  return (
    <Suspense fallback={ <p>Sub content is loading</p> }>
      <Show when={data()} keyed>
        <h2>{data().name}</h2>
        <p>This content is loaded asynchronously</p>
      </Show>
    </Suspense>
  );
}

const getData = (signal) => {
  // const [data, setData] = createSignal();
  const getResult = id => {
    const result = { name: id.toUpperCase() };
    return new Promise(res => {
      setTimeout(() => res(result), 1000);
    });
  }
  const data = createAsync(() => getResult(signal()))

  // createRenderEffect(() => {
  //   startTransition(async () => {
  //     const result = { name: signal()?.toUpperCase() };
  //     await new Promise(res => {
  //       setTimeout(() => res(result), 1000);
  //     });
  //     setData(result)
  //   });
  // });

  return data;
}

function SubTab3() {
  const params = useParams();
  const data = getData(() => params.id);

  return (
    <Suspense>
      <Show when={data()}>
        <h2>{data().name}</h2>
        <p>This content is loaded asynchronously</p>
      </Show>
    </Suspense>
  );
}

function Tab5() {
  return (
    <>
      <h1>Tab 5</h1>
      <p>
        This content is all synchronous so there is no transition and{" "}
        <code>isRouting</code> is never <code>true</code>.
      </p>
    </>
  );
}

function Tab6(props) {
  const params = useParams();
  return (
    <>
      <h1>Tab 6</h1>
      <nav class="tab-nav">
        <A href="a">SubTab A</A>
        <A href="b">SubTab B</A>
      </nav>
      <div class="tab-content">
        <Show when={params.id || true} keyed>
          {props.children}
        </Show>
      </div>
    </>
  );
}

function Tab7(props) {
  return (
    <>
      <h1>Tab 7</h1>
      <nav class="tab-nav">
        <A href="a">SubTab A</A>
        <A href="b">SubTab B</A>
      </nav>
      <div class="tab-content">
        {props.children}
      </div>
    </>
  );
}

function Tab8() {

  return (
    <>
      <h1>Tab 8</h1>
      <Img src="https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx173295-5DIOnrTYiF0a.jpg"></Img>
    </>
  );
}

function Img(props) {
  const [loaded] = createResource(() => props.src, async (src) => {
    const {resolve, promise} = Promise.withResolvers();
    const img = new Image();
    img.src = src;
    img.onload = resolve;
    img.onerror = resolve;
    await promise;
    return img;
  });

  return (
    <Show when={loaded()}>
      {loaded}
    </Show>
  );
}

function Loader() {
  const isRouting = useIsRouting();
  return <div class="loader" classList={{ active: isRouting() }} />;
}

function Navigation(props) {
  return (
    <>
      <Suspense fallback="Page is loading">
        <Loader />
        <nav class="tab-nav">
          <A href="/" end>
            Tab 1
          </A>
          <A href="/tab2">Tab 2</A>
          <A href="/tab3">Tab 3</A>
          <A href="/tab4">Tab 4 (redirect)</A>
          <A href="/tab4/a">Tab 4</A>
          <A href="/tab5">Tab 5</A>
          <A href="/tab6">Tab 6</A>
          <A href="/tab7">Tab 7</A>
          <A href="/tab8">Tab 8</A>
          <A href="/tab9">Tab 9 (redirect)</A>
          <A href="/tab9/a">Tab 9</A>
          <A href="/tab10">Tab 10</A>
        </nav>
        {props.children}
      </Suspense>
    </>
  );
}

export default function App() {
  return (
    <Router root={Navigation}>
      <Route path="/" component={Tab1} />
      <Route path="/tab2" component={Tab2} />
      <Route path="/tab3" component={Tab3} />
      <Route path="/tab4" component={Tab4}>
        <Route path="/" component={() => <Navigate href="a" />} />
        <Route path=":id" component={SubTab} />
      </Route>
      <Route path="/tab5" component={Tab5} />
      <Route path="/tab6" component={Tab6}>
        <Route path="/" component={() => <Navigate href="a" />} />
        <Route path=":id" component={SubTab2} />
      </Route>
      <Route path="/tab7" component={Tab7}>
        <Route path="/" component={() => <Navigate href="a" />} />
        <Route path=":id" component={SubTab2} />
      </Route>
      <Route path="/tab8" component={Tab8} />
      <Route path="/tab9" component={Tab9}>
        <Route path="/" component={() => <Navigate href="a" />} />
        <Route path=":id" component={SubTab} />
      </Route>
      <Route path="/tab10" component={Tab9}>
        <Route path="/" component={() => <Navigate href="a" />} />
        <Route path=":id" component={SubTab3} />
      </Route>
    </Router>
  );
}
