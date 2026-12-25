// Shown while one student loads: the way back, and the page's shapes under it.
import { Announce } from "@/components/Announce";
import { Shape, ShapeBox, Shapes } from "@/components/Shapes";
import { BackLink } from "@/components/student/BackLink";

const column = "flex min-w-0 flex-col gap-3 lg:gap-4";

export default function Loading() {
  return (
    <>
      <title>Loading the student</title>
      <Announce text="Loading the student" />
      <BackLink />
      <h1 className="sr-only">Loading the student</h1>
      <Shapes>
        <div className="flex h-[56px] flex-col justify-center gap-2.5 lg:h-[48px] lg:flex-row lg:items-center lg:justify-start lg:gap-6">
          <Shape className="h-7 w-48 bg-white lg:h-8 lg:w-64" />
          <Shape className="h-4 w-60 bg-white" />
        </div>
        <div className="flex flex-col gap-4 rounded-[18px] bg-white px-4 py-4 lg:flex-row lg:items-center lg:justify-between lg:px-[26px] lg:py-6">
          <Shape className="h-5 w-64" />
          <div className="flex gap-2.5">
            <Shape className="h-[46px] grow lg:w-[166px]" />
            <Shape className="h-[46px] w-[126px]" />
          </div>
        </div>
        <div className="grid gap-3 lg:grid-cols-[1fr_360px] lg:items-start lg:gap-4">
          <div className={column}>
            <ShapeBox lines={1}>
              <LineShape />
            </ShapeBox>
            <ShapeBox lines={2}>
              <LineShape />
            </ShapeBox>
            <ShapeBox lines={3}>
              <LineShape />
            </ShapeBox>
          </div>
          <div className={`${column} max-lg:hidden`}>
            <ShapeBox lines={9}>
              <LineShape />
            </ShapeBox>
          </div>
        </div>
      </Shapes>
    </>
  );
}

function LineShape() {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <Shape className="h-4 w-2/5" />
      <Shape className="h-4 w-1/4" />
    </div>
  );
}
